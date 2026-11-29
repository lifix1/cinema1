import type { NextFunction, Request, Response } from 'express';
import type { SearchTmdbQueryDto, TmdbIdParamDto } from '../dto/tmdb.dto.ts';
import { AppError } from '../errors/app-error.ts';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

function getTmdbToken(): string {
  return (process.env.TMDB_READ_TOKEN || '').trim();
}

async function fetchTmdb(endpoint: string, params: Record<string, string> = {}) {
  const token = getTmdbToken();
  if (!token) {
    throw new AppError(503, 'TMDB_NOT_CONFIGURED', 'Сервис TMDB не настроен на сервере');
  }

  const query = new URLSearchParams({
    language: 'ru-RU',
    ...params,
  });

  const response = await fetch(`${TMDB_BASE_URL}${endpoint}?${query.toString()}`, {
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new AppError(502, 'TMDB_UPSTREAM_ERROR', 'Ошибка при обращении к TMDB API');
  }

  return response.json();
}

export class TmdbController {
  async getTrending(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await fetchTmdb('/trending/movie/day');
      return res.status(200).json(data.results || []);
    } catch (error) {
      return next(error);
    }
  }

  async search(_req: Request, res: Response, next: NextFunction) {
    try {
      const query = res.locals.validatedQuery as SearchTmdbQueryDto;
      const data = await fetchTmdb('/search/movie', { query: query.q });
      return res.status(200).json(data.results || []);
    } catch (error) {
      return next(error);
    }
  }

  async getDetails(_req: Request, res: Response, next: NextFunction) {
    try {
      const params = res.locals.validatedParams as TmdbIdParamDto;
      const data = await fetchTmdb(`/movie/${params.id}`);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  }
}

export const tmdbController = new TmdbController();
