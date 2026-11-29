import {
  INITIAL_MOVIES,
  INITIAL_HALLS,
  INITIAL_REVIEWS,
  generateDefaultSessions,
} from '../initialData.js';

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export const getStoredMovies = () => {
  const data = localStorage.getItem('lumiere_movies');
  const parsed = safeJsonParse(data, null);
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed;
  }
  localStorage.setItem('lumiere_movies', JSON.stringify(INITIAL_MOVIES));
  return INITIAL_MOVIES;
};

export const saveStoredMovies = (movies) => {
  localStorage.setItem('lumiere_movies', JSON.stringify(movies));
};

export const getStoredSessions = () => {
  const today = new Date().toISOString().split('T')[0];
  const data = localStorage.getItem('lumiere_sessions');
  const parsed = safeJsonParse(data, null);

  if (Array.isArray(parsed) && parsed.length > 0) {
    const currentSessions = parsed.filter((s) => s.date >= today);
    if (currentSessions.length !== parsed.length) {
      localStorage.setItem('lumiere_sessions', JSON.stringify(currentSessions));
    }
    return currentSessions;
  }

  const defaultSessions = generateDefaultSessions(getStoredMovies());
  const currentDefaultSessions = defaultSessions.filter((s) => s.date >= today);
  localStorage.setItem('lumiere_sessions', JSON.stringify(currentDefaultSessions));
  return currentDefaultSessions;
};

export const saveStoredSessions = (sessions) => {
  const today = new Date().toISOString().split('T')[0];
  const currentSessions = sessions.filter((s) => s.date >= today);
  localStorage.setItem('lumiere_sessions', JSON.stringify(currentSessions));
};

export const getStoredBookings = () => {
  const parsed = safeJsonParse(localStorage.getItem('lumiere_bookings'), []);
  return Array.isArray(parsed) ? parsed : [];
};

export const saveStoredBookings = (bookings) => {
  localStorage.setItem('lumiere_bookings', JSON.stringify(bookings));
};

export const getStoredReviews = () => {
  const data = localStorage.getItem('lumiere_reviews');
  const parsed = safeJsonParse(data, null);
  if (Array.isArray(parsed)) {
    return parsed;
  }
  localStorage.setItem('lumiere_reviews', JSON.stringify(INITIAL_REVIEWS));
  return INITIAL_REVIEWS;
};

export const saveStoredReviews = (reviews) => {
  localStorage.setItem('lumiere_reviews', JSON.stringify(reviews));
};

export const getStoredHalls = () => {
  const data = localStorage.getItem('lumiere_halls');
  const parsed = safeJsonParse(data, null);
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed;
  }
  localStorage.setItem('lumiere_halls', JSON.stringify(INITIAL_HALLS));
  return INITIAL_HALLS;
};

export const saveStoredHalls = (halls) => {
  localStorage.setItem('lumiere_halls', JSON.stringify(halls));
};
