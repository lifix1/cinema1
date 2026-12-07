import { Router } from 'express';
import { Role } from '@prisma/client';
import { hallController } from '../controllers/hall.controller.ts';
import { IdParamDto } from '../dto/common.dto.ts';
import { CreateHallDto } from '../dto/hall.dto.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';
import { validateDto } from '../middlewares/validation.middleware.ts';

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
