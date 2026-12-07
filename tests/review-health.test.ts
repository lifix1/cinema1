import 'reflect-metadata';
import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { CreateReviewDto, ModerateReviewDto } from '../src/api/dto/review.dto.ts';
import { AppError } from '../src/api/errors/app-error.ts';
import { transformAndValidate } from '../src/api/middlewares/validation.middleware.ts';
import { healthRepository } from '../src/api/repositories/health.repository.ts';
import { movieRepository } from '../src/api/repositories/movie.repository.ts';
import { reviewRepository } from '../src/api/repositories/review.repository.ts';
import { healthService } from '../src/api/services/health.service.ts';
import { reviewService } from '../src/api/services/review.service.ts';

describe('Сценарий 3: Отзывы зрителей и статус сервиса (ReviewService, HealthService)', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  describe('ReviewService', () => {
    it('возвращает опубликованные отзывы для существующего фильма', async () => {
      const reviews = [{ id: 'r-1', rating: 5, text: 'Отличный фильм!' }];
      mock.method(movieRepository, 'findById', async () => ({ id: 'm-1' }) as any);
      mock.method(reviewRepository, 'findPublishedByMovieId', async () => reviews as any);

      const result = await reviewService.getMovieReviews('m-1');
      assert.deepEqual(result, reviews);
    });

    it('выбрасывает 404 MOVIE_NOT_FOUND при просмотре или создании отзыва для несуществующего фильма', async () => {
      mock.method(movieRepository, 'findById', async () => null);

      await assert.rejects(
        () => reviewService.getMovieReviews('missing'),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'MOVIE_NOT_FOUND'
      );

      await assert.rejects(
        () => reviewService.createMovieReview('missing', 'user-1', { rating: 5, text: 'Супер!' }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'MOVIE_NOT_FOUND'
      );
    });

    it('создаёт или обновляет отзыв зрителя', async () => {
      mock.method(movieRepository, 'findById', async () => ({ id: 'm-1' }) as any);
      mock.method(reviewRepository, 'createOrUpdate', async (data) => ({
        id: 'r-new',
        ...data,
        isPublished: true,
      }) as any);

      const review = await reviewService.createMovieReview('m-1', 'user-1', {
        rating: 4,
        text: 'Хороший звук и картинка',
      });
      assert.equal(review.id, 'r-new');
      assert.equal(review.rating, 4);
      assert.equal(review.isPublished, true);
    });

    it('модерирует существующий отзыв и выбрасывает 404 REVIEW_NOT_FOUND для отсутствующего', async () => {
      mock.method(reviewRepository, 'findById', async (id) =>
        (id === 'r-1' ? { id: 'r-1' } : null) as any
      );
      mock.method(reviewRepository, 'updatePublicationStatus', async (id, isPublished) => ({
        id,
        isPublished,
      }) as any);

      const moderated = await reviewService.moderateReview('r-1', false);
      assert.deepEqual(moderated, { id: 'r-1', isPublished: false });

      await assert.rejects(
        () => reviewService.moderateReview('missing', true),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'REVIEW_NOT_FOUND'
      );
    });

    it('валидирует CreateReviewDto и ModerateReviewDto', async () => {
      const valid = await transformAndValidate(CreateReviewDto, {
        rating: '5',
        text: '  Очень понравилось  ',
      });
      assert.equal(valid.rating, 5);
      assert.equal(valid.text, 'Очень понравилось');

      await assert.rejects(
        () => transformAndValidate(CreateReviewDto, { rating: '6', text: 'ок' }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.statusCode, 400);
          const details = err.details as Array<{ field: string }>;
          const fields = new Set(details.map((d) => d.field));
          assert.ok(fields.has('rating'));
          assert.ok(fields.has('text'));
          return true;
        }
      );

      await assert.rejects(
        () => transformAndValidate(ModerateReviewDto, { isPublished: 'yes' }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 400 && err.code === 'VALIDATION_ERROR'
      );
    });
  });

  describe('HealthService', () => {
    it('возвращает статус UP и задержку при доступной PostgreSQL', async () => {
      mock.method(healthRepository, 'checkDatabase', async () => ({
        connected: true,
        latencyMs: 12,
      }));

      const status = await healthService.getHealthStatus();
      assert.equal(status.status, 'UP');
      assert.equal(status.database.status, 'CONNECTED');
      assert.equal(status.database.latencyMs, 12);
      assert.ok(status.timestamp);
    });

    it('возвращает статус DEGRADED при недоступной PostgreSQL', async () => {
      mock.method(healthRepository, 'checkDatabase', async () => {
        throw new Error('Connection refused');
      });

      const status = await healthService.getHealthStatus();
      assert.equal(status.status, 'DEGRADED');
      assert.equal(status.database.status, 'DISCONNECTED');
      assert.ok(status.timestamp);
    });
  });
});
