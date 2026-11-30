import { Router } from 'express';
import { Role } from '@prisma/client';
import { hallController } from '../controllers/hall.controller.js';
import { IdParamDto } from '../dto/common.dto.js';
import { CreateHallDto } from '../dto/hall.dto.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validateDto } from '../middlewares/validation.middleware.js';

const router = Router();

router.get('/', (req, res, next) => hallController.getAll(req, res, next));
router.get('/:id/seats', validateDto(IdParamDto, 'params'), (req, res, next) =>
  hallController.getSeats(req, res, next)
);
router.post(
  '/',
  authenticate,
  authorize(Role.ADMIN),
  validateDto(CreateHallDto, 'body'),
  (req, res, next) => hallController.create(req, res, next)
);

export default router;
