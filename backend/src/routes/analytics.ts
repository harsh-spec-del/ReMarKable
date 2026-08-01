import { Router } from 'express';
import { AnalyticsController } from '../controllers/analyticsController';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new AnalyticsController();

router.use(authenticate);

router.get('/overview', controller.getOverview);
router.get('/top-students', controller.getTopStudents);
router.get('/by-department', controller.getByDepartment);
router.get('/by-year', controller.getByYear);
router.get('/by-category', controller.getByCategory);
router.get('/distribution', controller.getDistribution);
router.get('/stats', controller.getStats);

export default router;
