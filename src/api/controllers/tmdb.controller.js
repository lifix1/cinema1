import { AppError } from '../errors/app-error.js';

const TMDB_BASE_URL = (process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3')
  .trim()
  .replace(/\/+$/, '');

function getTmdbToken() {
  return (process.env.TMDB_READ_TOKEN || '').trim().replace(/^Bearer\s+/i, '');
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

  let response;
  try {
    response = await fetch(`${TMDB_BASE_URL}${endpoint}?${query.toString()}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Network error';
    console.error('TMDB network failure:', reason);
    throw new AppError(
      502,
      'TMDB_UPSTREAM_ERROR',
      'Не удалось подключиться к TMDB API. Если домен api.themoviedb.org недоступен в вашей сети, включите VPN или укажите прокси/зеркало в TMDB_BASE_URL.'
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new AppError(
        502,
        'TMDB_INVALID_TOKEN',
        'TMDB API отклонил токен (401). Проверьте TMDB_READ_TOKEN в файле .env.'
      );
    }
    throw new AppError(502, 'TMDB_UPSTREAM_ERROR', `Ошибка TMDB API (HTTP ${response.status})`);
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
