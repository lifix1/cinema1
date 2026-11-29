import type { NextFunction, Request, Response } from 'express';
import type { AdminClaimDto, AdminQuickLoginDto, LoginDto, RegisterDto } from '../dto/auth.dto.ts';
import { AppError } from '../errors/app-error.ts';
import { authService } from '../services/auth.service.ts';
import type { AuthenticatedRequest } from '../types/api.types.ts';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = req.body as RegisterDto;
      const result = await authService.register(payload);
      return res.status(201).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = req.body as LoginDto;
      const result = await authService.login(payload);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async adminQuickStatus(_req: Request, res: Response, next: NextFunction) {
    try {
      const status = await authService.getAdminQuickStatus();
      return res.status(200).json(status);
    } catch (error) {
      return next(error);
    }
  }

  async claimAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = req.body as AdminClaimDto;
      const result = await authService.claimAdmin(payload.password);
      return res.status(201).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async quickAdminLogin(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = req.body as AdminQuickLoginDto;
      const result = await authService.quickAdminLogin(payload.password);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация'));
      }
      const user = await authService.getProfile(req.user.id);
      return res.status(200).json(user);
    } catch (error) {
      return next(error);
    }
  }
}

export const authController = new AuthController();
