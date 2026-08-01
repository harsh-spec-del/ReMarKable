import { Router } from 'express';
import { NotificationController } from '../controllers/notificationController';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new NotificationController();

router.use(authenticate);

router.get('/', controller.getAll);
router.put('/:id/read', controller.markAsRead);
router.put('/read-all', controller.markAllAsRead);

export default router;
