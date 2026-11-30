import { AppError } from '../errors/app-error.js';
import { hallRepository } from '../repositories/hall.repository.js';

export class HallService {
  async getHalls() {
    return hallRepository.findAllActive();
  }

  async getHallSeats(hallId) {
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

  async createHall(input) {
    return hallRepository.createWithSeats(input);
  }
}

export const hallService = new HallService();
