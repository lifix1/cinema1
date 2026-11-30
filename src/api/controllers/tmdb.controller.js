import { AppError } from '../errors/app-error.js';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

function getTmdbToken() {
  return (process.env.TMDB_READ_TOKEN || '').trim();
}

async function fetchTmdb(endpoint, params = {}) {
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
  async getTrending(_req, res, next) {
    try {
      const data = await fetchTmdb('/trending/movie/day');
      return res.status(200).json(data.results || []);
    } catch (error) {
      return next(error);
    }
  }

  async search(_req, res, next) {
    try {
      const query = res.locals.validatedQuery;
      const data = await fetchTmdb('/search/movie', { query: query.q });
      return res.status(200).json(data.results || []);
    } catch (error) {
      return next(error);
    }
  }

  async getDetails(_req, res, next) {
    try {
      const params = res.locals.validatedParams;
      const data = await fetchTmdb(`/movie/${params.id}`);
      return res.status(200).json(data);
    } catch (error) {
      return next(error);
    }
  }
}

export const tmdbController = new TmdbController();
