import { ErrorLogModel } from '../../db/models/error-log.model.ts';
import { connectMongo, isMongoConnected } from '../../db/mongo.ts';
import { AppError } from '../errors/app-error.ts';

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordhash',
  'token',
  'authorization',
  'secret',
  'jwt_secret',
]);

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 4 || value === null || value === undefined) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeValue(item, depth + 1));
  }

  if (typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(key.toLowerCase())) {
        clean[key] = '[REDACTED]';
      } else {
        clean[key] = sanitizeValue(val, depth + 1);
      }
    }
    return clean;
  }

  return value;
}

export interface ErrorLogEntryInput {
  level?: 'ERROR' | 'WARN';
  statusCode: number;
  errorCode: string;
  message: string;
  stack?: string;
  method: string;
  path: string;
  userId?: string;
  userRole?: string;
  details?: unknown;
  userAgent?: string;
}

export class ErrorLogService {
  async logError(input: ErrorLogEntryInput): Promise<void> {
    try {
      const ready = isMongoConnected() || (await connectMongo());
      if (!ready) {
        return;
      }

      await ErrorLogModel.create({
        level: input.level || (input.statusCode >= 500 ? 'ERROR' : 'WARN'),
        statusCode: input.statusCode,
        errorCode: input.errorCode,
        message: input.message,
        stack: input.stack,
        method: input.method,
        path: input.path,
        userId: input.userId,
        userRole: input.userRole,
        details: sanitizeValue(input.details),
        userAgent: input.userAgent,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown MongoDB logging error';
      console.error('Failed to write error log to MongoDB:', msg);
    }
  }

  async getRecentLogs(filters: {
    limit: number;
    statusCode?: number;
    errorCode?: string;
  }) {
    const ready = isMongoConnected() || (await connectMongo());
    if (!ready) {
      throw new AppError(
        503,
        'MONGODB_UNAVAILABLE',
        'База данных логирования MongoDB не подключена или недоступна'
      );
    }

    const query: { statusCode?: number; errorCode?: string } = {};
    if (filters.statusCode !== undefined) {
      query.statusCode = filters.statusCode;
    }
    if (filters.errorCode) {
      query.errorCode = filters.errorCode;
    }

    const items = await ErrorLogModel.find(query)
      .sort({ createdAt: -1 })
      .limit(filters.limit)
      .select('-stack')
      .lean();

    return {
      count: items.length,
      items,
    };
  }
}

export const errorLogService = new ErrorLogService();
