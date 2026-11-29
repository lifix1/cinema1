import type { NextFunction, Request, Response } from 'express';
import { ListErrorLogsQueryDto } from '../dto/log.dto.ts';
import { transformAndValidate } from '../middlewares/validation.middleware.ts';
import { errorLogService } from '../services/error-log.service.ts';

export class LogController {
  async getErrorLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const query = await transformAndValidate(ListErrorLogsQueryDto, req.query);
      const result = await errorLogService.getRecentLogs(query);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  }
}

export const logController = new LogController();
