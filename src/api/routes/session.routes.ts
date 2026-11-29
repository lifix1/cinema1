import { Router } from 'express';
import { Role } from '@prisma/client';
import { sessionController } from '../controllers/session.controller.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';

const router = Router();

router.get('/', (req, res, next) => sessionController.getAll(req, res, next));
router.get('/:id/seats-availability', (req, res, next) =>
  sessionController.getSeatsAvailability(req, res, next)
);
router.post('/', authenticate, authorize(Role.MANAGER, Role.ADMIN), (req, res, next) =>
  sessionController.create(req, res, next)
);

export default router;
