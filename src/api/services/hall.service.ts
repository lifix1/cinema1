import { AppError } from '../errors/app-error.ts';
import { hallRepository } from '../repositories/hall.repository.ts';

export class HallService {
  async getHalls() {
    return hallRepository.findAllActive();
  }

  async getHallSeats(hallId: string) {
    const hall = await hallRepository.findById(hallId);
    if (!hall) {
      throw new AppError(404, 'HALL_NOT_FOUND', 'Кинозал не найден');
    }

    const seats = await hallRepository.findSeatsByHallId(hallId);
    return {
      hall,
      seats,
    };
  }

  async createHall(input: {
    name: string;
    rows: number;
    seatsPerRow: number;
    vipRows?: number[];
    screenType?: string;
    soundSystem?: string;
  }) {
    return hallRepository.createWithSeats(input);
  }
}

export const hallService = new HallService();
