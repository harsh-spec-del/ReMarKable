import { Router } from 'express';
import { StudentController } from '../controllers/studentController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
const controller = new StudentController();

router.get('/', authenticate, authorize('TEACHER', 'ADMIN'), controller.list);
router.get('/:id', authenticate, controller.getById);
router.get('/:id/achievements', authenticate, controller.getAchievements);
router.get('/:id/badges', authenticate, controller.getBadges);

export default router;
