import { Router } from 'express';
import { tmdbController } from '../controllers/tmdb.controller.ts';
import { SearchTmdbQueryDto, TmdbIdParamDto } from '../dto/tmdb.dto.ts';
import { validateDto } from '../middlewares/validation.middleware.ts';

const router = Router();

router.get('/trending', (req, res, next) => tmdbController.getTrending(req, res, next));
router.get('/search', validateDto(SearchTmdbQueryDto, 'query'), (req, res, next) =>
  tmdbController.search(req, res, next)
);
router.get('/movies/:id', validateDto(TmdbIdParamDto, 'params'), (req, res, next) =>
  tmdbController.getDetails(req, res, next)
);

export default router;
