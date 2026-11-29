import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { movieService } from '../services/movie.service.ts';

const listMoviesQuerySchema = z.object({
  genreId: z.coerce.number().int().positive().optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const createMovieSchema = z.object({
  tmdbId: z.number().int().positive().optional(),
  title: z.string().min(1, 'Название фильма обязательно'),
  originalTitle: z.string().optional(),
  description: z.string().optional(),
  durationMinutes: z.number().int().positive('Длительность должна быть больше 0'),
  releaseYear: z.number().int().min(1895).max(2100),
  posterUrl: z.string().url().optional(),
  backdropUrl: z.string().url().optional(),
  ageRating: z.string().optional(),
  rating: z.number().min(0).max(10).optional(),
  genreIds: z.array(z.number().int().positive()).optional(),
});

export class MovieController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = listMoviesQuerySchema.parse(req.query);
      const result = await movieService.getMovies(query);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = z.string().min(1).parse(req.params.id);
      const movie = await movieService.getMovieById(id);
      return res.status(200).json(movie);
    } catch (error) {
      return next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = createMovieSchema.parse(req.body);
      const created = await movieService.createMovie(payload);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = z.string().min(1).parse(req.params.id);
      const result = await movieService.deleteMovie(id);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async getGenres(_req: Request, res: Response, next: NextFunction) {
    try {
      const genres = await movieService.getGenres();
      return res.status(200).json(genres);
    } catch (error) {
      return next(error);
    }
  }
}

export const movieController = new MovieController();
