import { Router } from 'express';
import { movieController } from '../controllers/movie.controller.js';

const router = Router();

router.get('/', (req, res, next) => movieController.getGenres(req, res, next));

export default router;
