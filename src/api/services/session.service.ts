import { SeatType, SessionType } from '@prisma/client';
import { AppError } from '../errors/app-error.ts';
import { hallRepository } from '../repositories/hall.repository.ts';
import { movieRepository } from '../repositories/movie.repository.ts';
import { sessionRepository } from '../repositories/session.repository.ts';

export class SessionService {
  async getSessions(params: {
    date?: string;
    movieId?: string;
    hallId?: string;
  }) {
    return sessionRepository.findAll(params);
  }

  async getSeatsAvailability(sessionId: string) {
    const session = await sessionRepository.findByIdWithSeats(sessionId);
    if (!session) {
      throw new AppError(404, 'SESSION_NOT_FOUND', 'Сеанс не найден');
    }

    const bookedSeatIds = new Set(session.bookingSeats.map((bs) => bs.seatId));
    const basePrice = Number(session.basePrice);

    return {
      sessionId: session.id,
      movieTitle: session.movie.title,
      hallName: session.hall.name,
      startTime: session.startTime,
      basePrice,
      sessionType: session.sessionType,
      seats: session.hall.seats.map((seat) => ({
        seatId: seat.id,
        row: seat.row,
        number: seat.number,
        type: seat.seatType,
        isAvailable: !bookedSeatIds.has(seat.id),
        price: seat.seatType === SeatType.VIP ? Number((basePrice * 1.3).toFixed(2)) : basePrice,
      })),
    };
  }

  async createSession(input: {
    movieId: string;
    hallId: string;
    startTime: string;
    basePrice: number;
    sessionType: SessionType;
  }) {
    const movie = await movieRepository.findById(input.movieId);
    if (!movie) {
      throw new AppError(404, 'MOVIE_NOT_FOUND', 'Фильм не найден');
    }

    const hall = await hallRepository.findById(input.hallId);
    if (!hall) {
      throw new AppError(404, 'HALL_NOT_FOUND', 'Кинозал не найден');
    }

    const startTime = new Date(input.startTime);
    const endTime = new Date(startTime.getTime() + (movie.durationMinutes + 20) * 60_000);

    const overlapping = await sessionRepository.findOverlapping(input.hallId, startTime, endTime);
    if (overlapping) {
      throw new AppError(
        409,
        'SESSION_TIME_CONFLICT',
        'В выбранном зале на это время уже назначен другой сеанс'
      );
    }

    return sessionRepository.create({
      movieId: input.movieId,
      hallId: input.hallId,
      startTime,
      endTime,
      basePrice: input.basePrice,
      sessionType: input.sessionType,
    });
  }
}

export const sessionService = new SessionService();
