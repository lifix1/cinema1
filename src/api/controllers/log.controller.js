import { ListErrorLogsQueryDto } from '../dto/log.dto.js';
import { transformAndValidate } from '../middlewares/validation.middleware.js';
import { errorLogService } from '../services/error-log.service.js';

export class LogController {
  async getErrorLogs(req, res, next) {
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
