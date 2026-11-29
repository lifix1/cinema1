import { Router } from 'express';
import { Role } from '@prisma/client';
import { hallController } from '../controllers/hall.controller.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';

const router = Router();

router.get('/', (req, res, next) => hallController.getAll(req, res, next));
router.get('/:id/seats', (req, res, next) => hallController.getSeats(req, res, next));
router.post('/', authenticate, authorize(Role.ADMIN), (req, res, next) =>
  hallController.create(req, res, next)
);

export default router;
