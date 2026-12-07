import { Router } from 'express';
import { healthController } from '../controllers/health.controller.ts';

const router = Router();

router.get('/', (req, res, next) => healthController.check(req, res, next));

export default router;
