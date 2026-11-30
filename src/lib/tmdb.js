const FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=600&auto=format&fit=crop&q=80';
const FALLBACK_BACKDROP =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1600&auto=format&fit=crop&q=80';

const formatRuntime = (minutes) => {
  if (!minutes) return '2 ч 00 мин';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0) {
    return `${hrs} ч ${mins > 0 ? `${mins} мин` : ''}`.trim();
  }
  return `${mins} мин`;
};

export async function getTrendingMovies({ throwOnError = false } = {}) {
  try {
    const response = await fetch('/api/v1/tmdb/trending');
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      if (throwOnError) {
        throw new Error(data?.message || 'Не удалось загрузить тренды TMDB');
      }
      return [];
    }
    return Array.isArray(data) ? data : [];
  } catch (err) {
    if (throwOnError) {
      throw err instanceof Error ? err : new Error('Не удалось загрузить тренды TMDB');
    }
    return [];
  }
}

export async function searchMovies(query) {
  if (!query || !query.trim()) return [];
  const params = new URLSearchParams({ q: query.trim() });
  const response = await fetch(`/api/v1/tmdb/search?${params.toString()}`);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'Не удалось выполнить поиск в TMDB');
  }
  return Array.isArray(data) ? data : [];
}

export async function getMovieDetails(tmdbId) {
  try {
    const response = await fetch(`/api/v1/tmdb/movies/${encodeURIComponent(tmdbId)}`);
    if (!response.ok) return null;
    const movie = await response.json();

    const movieYear = movie.release_date
      ? parseInt(movie.release_date.split('-')[0], 10)
      : new Date().getFullYear();
    const movieRating = movie.vote_average
      ? Math.round((movie.vote_average / 2) * 10) / 10
      : 4.5;
    const matchRating = movie.popularity
      ? Math.min(99, Math.max(75, Math.round(movie.popularity % 25) + 75))
      : 90;

    const genreTags =
      Array.isArray(movie.genres) && movie.genres.length > 0
        ? movie.genres.slice(0, 3).map((g) => g.name)
        : ['Кино'];

    return {
      id: `tmdb-${movie.id}`,
      title: movie.title || movie.original_title,
      originalTitle: movie.original_title || '',
      year: movieYear,
      match: matchRating,
      tags: genreTags,
      duration: formatRuntime(movie.runtime),
      description: movie.overview || 'Сюжет фильма временно отсутствует.',
      posterUrl: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : FALLBACK_POSTER,
      backdropUrl: movie.backdrop_path
        ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
        : FALLBACK_BACKDROP,
      rating: movieRating > 0 ? movieRating : 4.5,
    };
  } catch {
    return null;
  }
}
