import { AppError } from '../errors/app-error.js';
import { reviewService } from '../services/review.service.js';

export class ReviewController {
  async getByMovie(req, res, next) {
    try {
      const params = res.locals.validatedParams || { movieId: req.params.movieId };
      const reviews = await reviewService.getMovieReviews(params.movieId);
      return res.status(200).json(reviews);
    } catch (error) {
      return next(error);
    }
  }

  async createForMovie(req, res, next) {
    try {
      if (!req.user) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
      }
      const params = res.locals.validatedParams || { movieId: req.params.movieId };
      const review = await reviewService.createMovieReview(params.movieId, req.user.id, req.body);
      return res.status(201).json(review);
    } catch (error) {
      return next(error);
    }
  }

  async moderate(req, res, next) {
    try {
      const params = res.locals.validatedParams || { id: req.params.id };
      const updated = await reviewService.moderateReview(params.id, req.body.isPublished);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }
}

export const reviewController = new ReviewController();
