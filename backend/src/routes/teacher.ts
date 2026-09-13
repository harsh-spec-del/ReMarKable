import { Router } from 'express';
import { TeacherController } from '../controllers/teacherController';
import { authenticate, authorize } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';

const router = Router();
const controller = new TeacherController();

router.use(authenticate, authorize('TEACHER', 'ADMIN'));

router.get('/pending', controller.getPendingVerifications);
router.post('/verify/:id', controller.verify);
router.get('/cgpa/template', controller.getCGPATemplate);
router.get('/students/report', controller.downloadAssignedStudentsReport);
router.post('/cgpa/upload', uploadSingle, controller.uploadCGPA);
router.get('/cgpa/history', controller.getCGPAHistory);
router.get('/cgpa/results/:uploadId', controller.getCGPAResults);

export default router;
