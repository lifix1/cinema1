import { AppError } from '../errors/app-error.js';
import { movieRepository } from '../repositories/movie.repository.js';
import { reviewRepository } from '../repositories/review.repository.js';

export class ReviewService {
  async getMovieReviews(movieId) {
    const movie = await movieRepository.findById(movieId);
    if (!movie) {
      throw new AppError(404, 'MOVIE_NOT_FOUND', 'Фильм не найден');
    }
    return reviewRepository.findPublishedByMovieId(movieId);
  }

  async createMovieReview(movieId, userId, input) {
    const movie = await movieRepository.findById(movieId);
    if (!movie) {
      throw new AppError(404, 'MOVIE_NOT_FOUND', 'Фильм не найден');
    }

    return reviewRepository.createOrUpdate({
      movieId,
      userId,
      rating: input.rating,
      text: input.text,
    });
  }

  async moderateReview(reviewId, isPublished) {
    const review = await reviewRepository.findById(reviewId);
    if (!review) {
      throw new AppError(404, 'REVIEW_NOT_FOUND', 'Отзыв не найден');
    }

    return reviewRepository.updatePublicationStatus(reviewId, isPublished);
  }
}

export const reviewService = new ReviewService();
