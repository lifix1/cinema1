import { AppError } from '../errors/app-error.ts';
import { movieRepository } from '../repositories/movie.repository.ts';
import { reviewRepository } from '../repositories/review.repository.ts';

export class ReviewService {
  async getMovieReviews(movieId: string) {
    const movie = await movieRepository.findById(movieId);
    if (!movie) {
      throw new AppError(404, 'MOVIE_NOT_FOUND', 'Фильм не найден');
    }
    return reviewRepository.findPublishedByMovieId(movieId);
  }

  async createMovieReview(
    movieId: string,
    userId: string,
    input: { rating: number; text: string }
  ) {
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

  async moderateReview(reviewId: string, isPublished: boolean) {
    const review = await reviewRepository.findById(reviewId);
    if (!review) {
      throw new AppError(404, 'REVIEW_NOT_FOUND', 'Отзыв не найден');
    }

    return reviewRepository.updatePublicationStatus(reviewId, isPublished);
  }
}

export const reviewService = new ReviewService();
