import { Router } from 'express';
import { Role } from '@prisma/client';
import { reviewController } from '../controllers/review.controller.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';

const router = Router();

router.patch(
  '/:id/moderate',
  authenticate,
  authorize(Role.MANAGER, Role.ADMIN),
  (req, res, next) => reviewController.moderate(req, res, next)
);

export default router;
