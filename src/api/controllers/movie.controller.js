import { movieService } from '../services/movie.service.js';

export class MovieController {
  async getAll(_req, res, next) {
    try {
      const query = res.locals.validatedQuery;
      const result = await movieService.getMovies(query);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const params = res.locals.validatedParams || { id: req.params.id };
      const movie = await movieService.getMovieById(params.id);
      return res.status(200).json(movie);
    } catch (error) {
      return next(error);
    }
  }

  async create(req, res, next) {
    try {
      const created = await movieService.createMovie(req.body);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const params = res.locals.validatedParams || { id: req.params.id };
      const result = await movieService.deleteMovie(params.id);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async getGenres(_req, res, next) {
    try {
      const genres = await movieService.getGenres();
      return res.status(200).json(genres);
    } catch (error) {
      return next(error);
    }
  }
}

export const movieController = new MovieController();
