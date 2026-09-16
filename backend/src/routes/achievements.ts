import { Router } from 'express';
import { AchievementController } from '../controllers/achievementController';
import { authenticate } from '../middleware/auth';
import { uploadMultiple } from '../middleware/upload';

const router = Router();
const controller = new AchievementController();

router.post('/', authenticate, uploadMultiple, controller.create);
router.get('/', authenticate, controller.list);
router.get('/categories', authenticate, controller.getCategories);
router.get('/:id', authenticate, controller.getById);
router.put('/:id', authenticate, controller.update);
router.delete('/:id', authenticate, controller.remove);
router.post('/:id/files', authenticate, uploadMultiple, controller.addFiles);
router.delete('/:id/files/:fileId', authenticate, controller.removeFile);

router.post('/categories', authenticate, controller.createCategory);
router.put('/categories/:id', authenticate, controller.updateCategory);
router.delete('/categories/:id', authenticate, controller.deleteCategory);

export default router;
