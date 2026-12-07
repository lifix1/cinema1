import 'reflect-metadata';
import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { SeatType, SessionType } from '@prisma/client';
import { ListMoviesQueryDto } from '../src/api/dto/movie.dto.ts';
import { CreateSessionDto, ListSessionsQueryDto } from '../src/api/dto/session.dto.ts';
import { AppError } from '../src/api/errors/app-error.ts';
import { transformAndValidate } from '../src/api/middlewares/validation.middleware.ts';
import { hallRepository } from '../src/api/repositories/hall.repository.ts';
import { movieRepository } from '../src/api/repositories/movie.repository.ts';
import { sessionRepository } from '../src/api/repositories/session.repository.ts';
import { hallService } from '../src/api/services/hall.service.ts';
import { movieService } from '../src/api/services/movie.service.ts';
import { sessionService } from '../src/api/services/session.service.ts';

describe('Сценарий 2: Просмотр справочной информации (фильмы, жанры, залы, сеансы)', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  describe('MovieService (афиша, карточка фильма, жанры)', () => {
    it('возвращает пагинированный список фильмов с плоским списком названий жанров', async () => {
      mock.method(movieRepository, 'findAll', async (params) => {
        assert.deepEqual(params, { genreId: 2, search: 'Интер', page: 1, limit: 10 });
        return {
          total: 1,
          items: [
            {
              id: 'm-1',
              tmdbId: 157336,
              title: 'Интерстеллар',
              originalTitle: 'Interstellar',
              description: 'Космическая одиссея',
              durationMinutes: 169,
              releaseYear: 2014,
              posterUrl: 'https://example.com/poster.jpg',
              backdropUrl: 'https://example.com/backdrop.jpg',
              ageRating: '12+',
              rating: 8.7,
              genres: [
                { genre: { id: 2, name: 'Фантастика', slug: 'sci-fi' } },
                { genre: { id: 1, name: 'Боевик', slug: 'action' } },
              ],
            },
          ],
        } as any;
      });

      const result = await movieService.getMovies({
        genreId: 2,
        search: 'Интер',
        page: 1,
        limit: 10,
      });

      assert.equal(result.total, 1);
      assert.equal(result.page, 1);
      assert.equal(result.limit, 10);
      assert.equal(result.items.length, 1);
      assert.deepEqual(result.items[0].genres, ['Фантастика', 'Боевик']);
    });

    it('возвращает пустой список фильмов, если по фильтру ничего не найдено', async () => {
      mock.method(movieRepository, 'findAll', async () => ({ total: 0, items: [] }));

      const result = await movieService.getMovies({ search: 'Несуществующий', page: 1, limit: 20 });
      assert.deepEqual(result, { total: 0, page: 1, limit: 20, items: [] });
    });

    it('возвращает детальную карточку фильма с объектами жанров', async () => {
      mock.method(movieRepository, 'findById', async () => ({
        id: 'm-1',
        title: 'Джон Уик 4',
        durationMinutes: 169,
        genres: [{ genre: { id: 1, name: 'Боевик', slug: 'action' } }],
        sessions: [],
        reviews: [],
      }) as any);

      const movie = await movieService.getMovieById('m-1');
      assert.equal(movie.id, 'm-1');
      assert.deepEqual(movie.genres, [{ id: 1, name: 'Боевик', slug: 'action' }]);
    });

    it('выбрасывает 404 MOVIE_NOT_FOUND при запросе несуществующего фильма', async () => {
      mock.method(movieRepository, 'findById', async () => null);

      await assert.rejects(
        () => movieService.getMovieById('missing-movie'),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'MOVIE_NOT_FOUND'
      );
    });

    it('возвращает справочник жанров', async () => {
      const genres = [
        { id: 1, name: 'Анимация', slug: 'animation' },
        { id: 2, name: 'Боевик', slug: 'action' },
      ];
      mock.method(movieRepository, 'findAllGenres', async () => genres as any);

      const result = await movieService.getGenres();
      assert.deepEqual(result, genres);
    });

    it('удаляет существующий фильм и выбрасывает 404 для отсутствующего', async () => {
      mock.method(movieRepository, 'findById', async (id) =>
        (id === 'm-1' ? { id: 'm-1' } : null) as any
      );
      const deleteMock = mock.method(movieRepository, 'deleteById', async () => ({ id: 'm-1' }) as any);

      const deleted = await movieService.deleteMovie('m-1');
      assert.deepEqual(deleted, { deleted: true, id: 'm-1' });
      assert.equal(deleteMock.mock.callCount(), 1);

      await assert.rejects(
        () => movieService.deleteMovie('m-404'),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'MOVIE_NOT_FOUND'
      );
    });
  });

  describe('HallService (кинозалы и схемы мест)', () => {
    it('возвращает список активных кинозалов', async () => {
      const halls = [{ id: 'h-1', name: 'Зал 1 — IMAX Laser', totalSeats: 24 }];
      mock.method(hallRepository, 'findAllActive', async () => halls as any);

      const result = await hallService.getHalls();
      assert.deepEqual(result, halls);
    });

    it('возвращает информацию о зале и схему его кресел', async () => {
      const hall = { id: 'h-1', name: 'Зал 1 — IMAX Laser', totalSeats: 2 };
      const seats = [
        { id: 's-1', row: 1, number: 1, seatType: SeatType.STANDARD },
        { id: 's-2', row: 2, number: 1, seatType: SeatType.VIP },
      ];
      mock.method(hallRepository, 'findById', async () => hall as any);
      mock.method(hallRepository, 'findSeatsByHallId', async () => seats as any);

      const result = await hallService.getHallSeats('h-1');
      assert.deepEqual(result, { hall, seats });
    });

    it('выбрасывает 404 HALL_NOT_FOUND, если зал не найден', async () => {
      mock.method(hallRepository, 'findById', async () => null);

      await assert.rejects(
        () => hallService.getHallSeats('missing-hall'),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'HALL_NOT_FOUND'
      );
    });
  });

  describe('SessionService (расписание и доступность мест)', () => {
    it('возвращает список сеансов с переданными фильтрами', async () => {
      const sessions = [{ id: 'ses-1', movieId: 'm-1', hallId: 'h-1' }];
      mock.method(sessionRepository, 'findAll', async (params) => {
        assert.deepEqual(params, { date: '2026-12-08', movieId: 'm-1' });
        return sessions as any;
      });

      const result = await sessionService.getSessions({ date: '2026-12-08', movieId: 'm-1' });
      assert.deepEqual(result, sessions);
    });

    it('корректно рассчитывает доступность мест и наценку +30% для VIP-кресел', async () => {
      const startTime = new Date('2026-12-08T19:00:00.000Z');
      mock.method(sessionRepository, 'findByIdWithSeats', async () => ({
        id: 'ses-1',
        startTime,
        basePrice: '333.33',
        sessionType: SessionType.FORMAT_IMAX,
        movie: { title: 'Интерстеллар' },
        hall: {
          name: 'Зал 1 — IMAX',
          seats: [
            { id: 's-1', row: 1, number: 1, seatType: SeatType.STANDARD },
            { id: 's-2', row: 1, number: 2, seatType: SeatType.STANDARD },
            { id: 's-3', row: 3, number: 1, seatType: SeatType.VIP },
          ],
        },
        bookingSeats: [{ seatId: 's-2' }],
      }) as any);

      const result = await sessionService.getSeatsAvailability('ses-1');
      assert.equal(result.sessionId, 'ses-1');
      assert.equal(result.movieTitle, 'Интерстеллар');
      assert.equal(result.hallName, 'Зал 1 — IMAX');
      assert.equal(result.basePrice, 333.33);
      assert.deepEqual(result.seats, [
        { seatId: 's-1', row: 1, number: 1, type: SeatType.STANDARD, isAvailable: true, price: 333.33 },
        { seatId: 's-2', row: 1, number: 2, type: SeatType.STANDARD, isAvailable: false, price: 333.33 },
        { seatId: 's-3', row: 3, number: 1, type: SeatType.VIP, isAvailable: true, price: 433.33 },
      ]);
    });

    it('выбрасывает 404 SESSION_NOT_FOUND при запросе мест несуществующего сеанса', async () => {
      mock.method(sessionRepository, 'findByIdWithSeats', async () => null);

      await assert.rejects(
        () => sessionService.getSeatsAvailability('missing-session'),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'SESSION_NOT_FOUND'
      );
    });

    it('создаёт сеанс с учётом длительности фильма и 20-минутного перерыва', async () => {
      let savedSession: { endTime: Date } | null = null;
      mock.method(movieRepository, 'findById', async () => ({ id: 'm-1', durationMinutes: 120 }) as any);
      mock.method(hallRepository, 'findById', async () => ({ id: 'h-1', name: 'Зал 1' }) as any);
      mock.method(sessionRepository, 'findOverlapping', async () => null);
      mock.method(sessionRepository, 'create', async (data) => {
        savedSession = data;
        return { id: 'ses-new', ...data } as any;
      });

      const created = await sessionService.createSession({
        movieId: 'm-1',
        hallId: 'h-1',
        startTime: '2026-12-08T18:00:00.000Z',
        basePrice: 550,
        sessionType: SessionType.FORMAT_3D,
      });

      assert.equal(created.id, 'ses-new');
      assert.ok(savedSession);
      assert.equal(savedSession.endTime.toISOString(), '2026-12-08T20:20:00.000Z');
    });

    it('отклоняет создание сеанса при отсутствии фильма (404), зала (404) или конфликте времени (409)', async () => {
      mock.method(movieRepository, 'findById', async () => null);
      await assert.rejects(
        () =>
          sessionService.createSession({
            movieId: 'm-missing',
            hallId: 'h-1',
            startTime: '2026-12-08T18:00:00.000Z',
            basePrice: 500,
            sessionType: SessionType.FORMAT_2D,
          }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'MOVIE_NOT_FOUND'
      );

      mock.restoreAll();
      mock.method(movieRepository, 'findById', async () => ({ id: 'm-1', durationMinutes: 100 }) as any);
      mock.method(hallRepository, 'findById', async () => null);
      await assert.rejects(
        () =>
          sessionService.createSession({
            movieId: 'm-1',
            hallId: 'h-missing',
            startTime: '2026-12-08T18:00:00.000Z',
            basePrice: 500,
            sessionType: SessionType.FORMAT_2D,
          }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 404 && err.code === 'HALL_NOT_FOUND'
      );

      mock.restoreAll();
      mock.method(movieRepository, 'findById', async () => ({ id: 'm-1', durationMinutes: 100 }) as any);
      mock.method(hallRepository, 'findById', async () => ({ id: 'h-1' }) as any);
      mock.method(sessionRepository, 'findOverlapping', async () => ({ id: 'existing-ses' }) as any);
      await assert.rejects(
        () =>
          sessionService.createSession({
            movieId: 'm-1',
            hallId: 'h-1',
            startTime: '2026-12-08T18:00:00.000Z',
            basePrice: 500,
            sessionType: SessionType.FORMAT_2D,
          }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 409 && err.code === 'SESSION_TIME_CONFLICT'
      );
    });
  });

  describe('Валидация DTO справочной информации', () => {
    it('подставляет значения пагинации по умолчанию и преобразует числовые query-параметры', async () => {
      const defaults = await transformAndValidate(ListMoviesQueryDto, {});
      assert.equal(defaults.page, 1);
      assert.equal(defaults.limit, 20);

      const custom = await transformAndValidate(ListMoviesQueryDto, {
        genreId: '3',
        search: '  Райя  ',
        page: '2',
        limit: '15',
      });
      assert.equal(custom.genreId, 3);
      assert.equal(custom.search, 'Райя');
      assert.equal(custom.page, 2);
      assert.equal(custom.limit, 15);
    });

    it('отклоняет некорректные параметры пагинации и фильтрации фильмов', async () => {
      await assert.rejects(
        () =>
          transformAndValidate(ListMoviesQueryDto, {
            genreId: '0',
            page: '-2',
            limit: '500',
          }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.statusCode, 400);
          const details = err.details as Array<{ field: string }>;
          const fields = new Set(details.map((d) => d.field));
          assert.ok(fields.has('genreId'));
          assert.ok(fields.has('page'));
          assert.ok(fields.has('limit'));
          return true;
        }
      );
    });

    it('проверяет формат даты YYYY-MM-DD в фильтре расписания и поля создания сеанса', async () => {
      const validQuery = await transformAndValidate(ListSessionsQueryDto, {
        date: '2026-12-08',
        movieId: '  m-1  ',
        hallId: '   ',
      });
      assert.equal(validQuery.date, '2026-12-08');
      assert.equal(validQuery.movieId, 'm-1');
      assert.equal(validQuery.hallId, undefined);

      await assert.rejects(
        () => transformAndValidate(ListSessionsQueryDto, { date: '08.12.2026' }),
        (err: unknown) =>
          err instanceof AppError && err.statusCode === 400 && err.code === 'VALIDATION_ERROR'
      );

      await assert.rejects(
        () =>
          transformAndValidate(CreateSessionDto, {
            movieId: 'm-1',
            hallId: 'h-1',
            startTime: 'invalid-date',
            basePrice: '0',
            sessionType: 'FORMAT_4DX',
          }),
        (err: unknown) => {
          assert.ok(err instanceof AppError);
          assert.equal(err.statusCode, 400);
          const details = err.details as Array<{ field: string }>;
          const fields = new Set(details.map((d) => d.field));
          assert.ok(fields.has('startTime'));
          assert.ok(fields.has('basePrice'));
          assert.ok(fields.has('sessionType'));
          return true;
        }
      );
    });
  });
});
