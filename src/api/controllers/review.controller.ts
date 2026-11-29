import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../errors/app-error.ts';
import { reviewService } from '../services/review.service.ts';
import type { AuthenticatedRequest } from '../types/api.types.ts';

const createReviewSchema = z.object({
  rating: z.number().int().min(1, 'Минимальная оценка 1').max(5, 'Максимальная оценка 5'),
  text: z.string().min(3, 'Текст отзыва должен содержать минимум 3 символа'),
});

const moderateReviewSchema = z.object({
  isPublished: z.boolean(),
});

export class ReviewController {
  async getByMovie(req: Request, res: Response, next: NextFunction) {
    try {
      const movieId = z.string().min(1).parse(req.params.movieId);
      const reviews = await reviewService.getMovieReviews(movieId);
      return res.status(200).json(reviews);
    } catch (error) {
      return next(error);
    }
  }

  async createForMovie(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
      }
      const movieId = z.string().min(1).parse(req.params.movieId);
      const payload = createReviewSchema.parse(req.body);
      const review = await reviewService.createMovieReview(movieId, req.user.id, payload);
      return res.status(201).json(review);
    } catch (error) {
      return next(error);
    }
  }

  async moderate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const id = z.string().min(1).parse(req.params.id);
      const payload = moderateReviewSchema.parse(req.body);
      const updated = await reviewService.moderateReview(id, payload.isPublished);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }
}

export const reviewController = new ReviewController();
