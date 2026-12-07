import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { AppError } from '../errors/app-error.ts';
import { signAccessToken } from '../middlewares/auth.middleware.ts';
import { userRepository } from '../repositories/user.repository.ts';

function getConfiguredAdminPasscode() {
  return (process.env.ADMIN_PASSCODE || process.env.SEED_ADMIN_PASSWORD || '').trim();
}

function constantTimePasscodeMatch(input: string, expected: string) {
  const inputDigest = crypto.createHash('sha256').update(input).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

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

  async getAdminQuickStatus() {
    const envPasscode = getConfiguredAdminPasscode();
    const hasEnvPasscode = Boolean(envPasscode);
    const hasAdminAccount = await userRepository.hasAnyAdmin();

    return {
      hasEnvPasscode,
      hasAdminAccount,
      canClaimAdmin: !hasEnvPasscode && !hasAdminAccount,
    };
  }

  async claimAdmin(password: string) {
    if (getConfiguredAdminPasscode()) {
      throw new AppError(
        403,
        'ADMIN_CLAIM_DISABLED',
        'Пароль администратора уже задан через переменные окружения'
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await userRepository.claimInitialAdmin(passwordHash);
    if (!created) {
      throw new AppError(
        409,
        'ADMIN_ALREADY_EXISTS',
        'Администратор уже настроен. Используйте быстрый вход по паролю.'
      );
    }

    const token = signAccessToken({
      id: created.id,
      email: created.email,
      role: created.role,
    });

    return { token, user: created };
  }

  async quickAdminLogin(password: string) {
    const envPasscode = getConfiguredAdminPasscode();

    if (envPasscode) {
      if (!constantTimePasscodeMatch(password, envPasscode)) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Неверный пароль администратора');
      }

      const admin = await userRepository.findFirstAdminForAuth();
      if (!admin) {
        const passwordHash = await bcrypt.hash(envPasscode, 10);
        const claimed = await userRepository.claimInitialAdmin(passwordHash);
        const target = claimed ?? (await userRepository.findFirstAdminForAuth());
        if (!target) {
          throw new AppError(500, 'ADMIN_PROVISION_FAILED', 'Не удалось инициализировать администратора');
        }
        const token = signAccessToken({
          id: target.id,
          email: target.email,
          role: target.role,
        });
        return {
          token,
          user: {
            id: target.id,
            email: target.email,
            firstName: target.firstName,
            lastName: target.lastName,
            phone: target.phone,
            role: target.role,
          },
        };
      }

      const token = signAccessToken({
        id: admin.id,
        email: admin.email,
        role: admin.role,
      });

      return {
        token,
        user: {
          id: admin.id,
          email: admin.email,
          firstName: admin.firstName,
          lastName: admin.lastName,
          phone: admin.phone,
          role: admin.role,
        },
      };
    }

    const admin = await userRepository.findFirstAdminForAuth();
    if (!admin) {
      throw new AppError(
        404,
        'ADMIN_NOT_CONFIGURED',
        'Администратор ещё не настроен. Задайте первоначальный пароль администратора.'
      );
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Неверный пароль администратора');
    }

    const token = signAccessToken({
      id: admin.id,
      email: admin.email,
      role: admin.role,
    });

    return {
      token,
      user: {
        id: admin.id,
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        phone: admin.phone,
        role: admin.role,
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
