import { Router } from 'express';
import { Role } from '@prisma/client';
import { movieController } from '../controllers/movie.controller.js';
import { reviewController } from '../controllers/review.controller.js';
import { IdParamDto, MovieIdParamDto } from '../dto/common.dto.js';
import { CreateMovieDto, ListMoviesQueryDto } from '../dto/movie.dto.js';
import { CreateReviewDto } from '../dto/review.dto.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validateDto } from '../middlewares/validation.middleware.js';

const router = Router();

router.get('/', validateDto(ListMoviesQueryDto, 'query'), (req, res, next) =>
  movieController.getAll(req, res, next)
);
router.get('/:id', validateDto(IdParamDto, 'params'), (req, res, next) =>
  movieController.getById(req, res, next)
);
router.post(
  '/',
  authenticate,
  authorize(Role.MANAGER, Role.ADMIN),
  validateDto(CreateMovieDto, 'body'),
  (req, res, next) => movieController.create(req, res, next)
);
router.delete(
  '/:id',
  authenticate,
  authorize(Role.ADMIN),
  validateDto(IdParamDto, 'params'),
  (req, res, next) => movieController.delete(req, res, next)
);

router.get('/:movieId/reviews', validateDto(MovieIdParamDto, 'params'), (req, res, next) =>
  reviewController.getByMovie(req, res, next)
);
router.post(
  '/:movieId/reviews',
  authenticate,
  authorize(Role.CUSTOMER, Role.ADMIN),
  validateDto(MovieIdParamDto, 'params'),
  validateDto(CreateReviewDto, 'body'),
  (req, res, next) => reviewController.createForMovie(req, res, next)
);

export default router;
