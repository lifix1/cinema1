import { AppError } from '../errors/app-error.ts';
import { movieRepository } from '../repositories/movie.repository.ts';

export class MovieService {
  async getMovies(params: {
    genreId?: number;
    search?: string;
    page: number;
    limit: number;
  }) {
    const { total, items } = await movieRepository.findAll(params);

    return {
      total,
      page: params.page,
      limit: params.limit,
      items: items.map((movie) => ({
        id: movie.id,
        tmdbId: movie.tmdbId,
        title: movie.title,
        originalTitle: movie.originalTitle,
        description: movie.description,
        durationMinutes: movie.durationMinutes,
        releaseYear: movie.releaseYear,
        posterUrl: movie.posterUrl,
        backdropUrl: movie.backdropUrl,
        ageRating: movie.ageRating,
        rating: movie.rating,
        genres: movie.genres.map((mg) => mg.genre.name),
      })),
    };
  }

  async getMovieById(id: string) {
    const movie = await movieRepository.findById(id);
    if (!movie) {
      throw new AppError(404, 'MOVIE_NOT_FOUND', 'Фильм не найден');
    }

    return {
      ...movie,
      genres: movie.genres.map((mg) => mg.genre),
    };
  }

  async createMovie(input: {
    tmdbId?: number;
    title: string;
    originalTitle?: string;
    description?: string;
    durationMinutes: number;
    releaseYear: number;
    posterUrl?: string;
    backdropUrl?: string;
    ageRating?: string;
    rating?: number;
    genreIds?: number[];
  }) {
    const created = await movieRepository.create(input);
    return {
      ...created,
      genres: created.genres.map((mg) => mg.genre),
    };
  }

  async deleteMovie(id: string) {
    const existing = await movieRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'MOVIE_NOT_FOUND', 'Фильм не найден');
    }

    await movieRepository.deleteById(id);
    return { deleted: true, id };
  }

  async getGenres() {
    return movieRepository.findAllGenres();
  }
}

export const movieService = new MovieService();
