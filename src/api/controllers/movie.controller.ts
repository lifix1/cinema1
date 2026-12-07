import type { NextFunction, Request, Response } from 'express';
import type { IdParamDto } from '../dto/common.dto.ts';
import type { CreateMovieDto, ListMoviesQueryDto } from '../dto/movie.dto.ts';
import { movieService } from '../services/movie.service.ts';

export class MovieController {
  async getAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const query = res.locals.validatedQuery as ListMoviesQueryDto;
      const result = await movieService.getMovies(query);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const params = (res.locals.validatedParams as IdParamDto | undefined) || {
        id: req.params.id,
      };
      const movie = await movieService.getMovieById(params.id);
      return res.status(200).json(movie);
    } catch (error) {
      return next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = req.body as CreateMovieDto;
      const created = await movieService.createMovie(payload);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const params = (res.locals.validatedParams as IdParamDto | undefined) || {
        id: req.params.id,
      };
      const result = await movieService.deleteMovie(params.id);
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
