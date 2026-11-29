import { Router } from 'express';
import { Role } from '@prisma/client';
import { movieController } from '../controllers/movie.controller.ts';
import { reviewController } from '../controllers/review.controller.ts';
import { authenticate, authorize } from '../middlewares/auth.middleware.ts';

const router = Router();

router.get('/', (req, res, next) => movieController.getAll(req, res, next));
router.get('/:id', (req, res, next) => movieController.getById(req, res, next));
router.post('/', authenticate, authorize(Role.MANAGER, Role.ADMIN), (req, res, next) =>
  movieController.create(req, res, next)
);
router.delete('/:id', authenticate, authorize(Role.ADMIN), (req, res, next) =>
  movieController.delete(req, res, next)
);

router.get('/:movieId/reviews', (req, res, next) => reviewController.getByMovie(req, res, next));
router.post(
  '/:movieId/reviews',
  authenticate,
  authorize(Role.CUSTOMER, Role.ADMIN),
  (req, res, next) => reviewController.createForMovie(req, res, next)
);

export default router;
