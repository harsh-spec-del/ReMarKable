import { Router } from 'express';
import { BadgeController } from '../controllers/badgeController';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new BadgeController();

router.use(authenticate);

router.get('/', controller.getAll);
router.get('/:id', controller.getById);

export default router;
