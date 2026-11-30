import { AppError } from '../errors/app-error.js';
import { authService } from '../services/auth.service.js';

export class AuthController {
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      return res.status(201).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async adminQuickStatus(_req, res, next) {
    try {
      const status = await authService.getAdminQuickStatus();
      return res.status(200).json(status);
    } catch (error) {
      return next(error);
    }
  }

  async claimAdmin(req, res, next) {
    try {
      const result = await authService.claimAdmin(req.body.password);
      return res.status(201).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async quickAdminLogin(req, res, next) {
    try {
      const result = await authService.quickAdminLogin(req.body.password);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }

  async me(req, res, next) {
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
