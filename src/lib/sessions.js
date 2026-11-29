export const DEFAULT_HALL_IDS = ['hall-imax', 'hall-dolby', 'hall-vip'];
export const DEFAULT_SESSION_TIMES = ['12:15', '15:30', '19:00', '21:45'];

export function getRelativeDate(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().split('T')[0];
}

export function getNextSevenDays() {
  const days = [];
  const weekdays = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const months = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];

    let label = '';
    if (i === 0) label = 'Сегодня';
    else if (i === 1) label = 'Завтра';
    else label = `${date.getDate()} ${months[date.getMonth()]}`;

    days.push({ dateStr, label, weekday: weekdays[date.getDay()] });
  }

  return days;
}

export function getSessionPrice(time, hallId) {
  const hour = parseInt(time.split(':')[0], 10);
  let base = hour < 14 ? 300 : hour < 19 ? 420 : 500;
  if (hallId === 'hall-imax') base += 120;
  if (hallId === 'hall-vip') base += 350;
  return base;
}

export function generateSessionsForMovie(movieId, hallIds = DEFAULT_HALL_IDS) {
  const activeHallIds = hallIds.length > 0 ? hallIds : DEFAULT_HALL_IDS;
  const days = getNextSevenDays();
  const generated = [];

  days.forEach((day, dayIdx) => {
    const t1 = DEFAULT_SESSION_TIMES[dayIdx % DEFAULT_SESSION_TIMES.length];
    const t2 = DEFAULT_SESSION_TIMES[(dayIdx + 2) % DEFAULT_SESSION_TIMES.length];
    const h1 = activeHallIds[dayIdx % activeHallIds.length];
    const h2 = activeHallIds[(dayIdx + 1) % activeHallIds.length];

    generated.push({
      id: `sess-auto-${movieId}-${day.dateStr}-1`,
      movieId,
      hallId: h1,
      date: day.dateStr,
      time: t1,
      price: getSessionPrice(t1, h1),
    });

    generated.push({
      id: `sess-auto-${movieId}-${day.dateStr}-2`,
      movieId,
      hallId: h2,
      date: day.dateStr,
      time: t2,
      price: getSessionPrice(t2, h2),
    });
  });

  return generated;
}

export function syncSessionsWithDates(moviesList, sessionsList, hallIds = DEFAULT_HALL_IDS) {
  const today = new Date().toISOString().split('T')[0];
  const days = getNextSevenDays();
  const activeHallIds = hallIds.length > 0 ? hallIds : DEFAULT_HALL_IDS;
  const updated = sessionsList.filter((s) => s.date >= today);
  let hasChanges = updated.length !== sessionsList.length;

  moviesList.forEach((movie) => {
    days.forEach((day, dayIdx) => {
      const hasSessionOnDay = updated.some(
        (s) => s.movieId === movie.id && s.date === day.dateStr
      );
      if (!hasSessionOnDay) {
        const t1 = DEFAULT_SESSION_TIMES[dayIdx % DEFAULT_SESSION_TIMES.length];
        const t2 = DEFAULT_SESSION_TIMES[(dayIdx + 2) % DEFAULT_SESSION_TIMES.length];
        const h1 = activeHallIds[dayIdx % activeHallIds.length];
        const h2 = activeHallIds[(dayIdx + 1) % activeHallIds.length];

        updated.push({
          id: `sess-auto-${movie.id}-${day.dateStr}-1`,
          movieId: movie.id,
          hallId: h1,
          date: day.dateStr,
          time: t1,
          price: getSessionPrice(t1, h1),
        });

        updated.push({
          id: `sess-auto-${movie.id}-${day.dateStr}-2`,
          movieId: movie.id,
          hallId: h2,
          date: day.dateStr,
          time: t2,
          price: getSessionPrice(t2, h2),
        });

        hasChanges = true;
      }
    });
  });

  return { sessions: updated, hasChanges };
}
