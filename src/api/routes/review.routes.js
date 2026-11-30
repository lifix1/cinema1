import { Router } from 'express';
import { Role } from '@prisma/client';
import { reviewController } from '../controllers/review.controller.js';
import { IdParamDto } from '../dto/common.dto.js';
import { ModerateReviewDto } from '../dto/review.dto.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validateDto } from '../middlewares/validation.middleware.js';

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
