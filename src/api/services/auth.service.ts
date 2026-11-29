import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { AppError } from '../errors/app-error.ts';
import { signAccessToken } from '../middlewares/auth.middleware.ts';
import { userRepository } from '../repositories/user.repository.ts';

export class AuthService {
  async register(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) {
    const existing = await userRepository.findByEmailForAuth(input.email);
    if (existing) {
      throw new AppError(409, 'EMAIL_EXISTS', 'Пользователь с таким email уже зарегистрирован');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await userRepository.create({
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      role: Role.CUSTOMER,
    });

    const token = signAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return { token, user };
  }

  async login(input: { email: string; password: string }) {
    const user = await userRepository.findByEmailForAuth(input.email);
    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Неверный email или пароль');
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Неверный email или пароль');
    }

    const token = signAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError(404, 'USER_NOT_FOUND', 'Пользователь не найден');
    }
    return user;
  }
}

export const authService = new AuthService();
