import { Router } from 'express';
import { Role } from '@prisma/client';
import { reviewController } from '../controllers/review.controller.ts';
import { IdParamDto } from '../dto/common.dto.ts';
import { ModerateReviewDto } from '../dto/review.dto.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';
import { validateDto } from '../middlewares/validation.middleware.ts';

const router = Router();

router.patch(
  '/:id/moderate',
  authenticate,
  authorize(Role.MANAGER, Role.ADMIN),
  validateDto(IdParamDto, 'params'),
  validateDto(ModerateReviewDto, 'body'),
  (req, res, next) => reviewController.moderate(req, res, next)
);

export default router;
