import type { NextFunction, Request, Response } from 'express';
import type { IdParamDto, MovieIdParamDto } from '../dto/common.dto.ts';
import type { CreateReviewDto, ModerateReviewDto } from '../dto/review.dto.ts';
import { AppError } from '../errors/app-error.ts';
import { reviewService } from '../services/review.service.ts';
import type { AuthenticatedRequest } from '../types/api.types.ts';

export class ReviewController {
  async getByMovie(req: Request, res: Response, next: NextFunction) {
    try {
      const params = (res.locals.validatedParams as MovieIdParamDto | undefined) || {
        movieId: req.params.movieId,
      };
      const reviews = await reviewService.getMovieReviews(params.movieId);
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
      const params = (res.locals.validatedParams as MovieIdParamDto | undefined) || {
        movieId: req.params.movieId,
      };
      const payload = req.body as CreateReviewDto;
      const review = await reviewService.createMovieReview(params.movieId, req.user.id, payload);
      return res.status(201).json(review);
    } catch (error) {
      return next(error);
    }
  }

  async moderate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const params = (res.locals.validatedParams as IdParamDto | undefined) || {
        id: req.params.id,
      };
      const payload = req.body as ModerateReviewDto;
      const updated = await reviewService.moderateReview(params.id, payload.isPublished);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }
}

export const reviewController = new ReviewController();
