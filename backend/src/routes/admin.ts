import { Router } from 'express';
import { AdminController } from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
const controller = new AdminController();

router.use(authenticate, authorize('ADMIN'));

router.get('/users', controller.listUsers);
router.put('/users/:id', controller.updateUser);
router.delete('/users/:id', controller.deleteUser);
router.put('/teachers/:id/students', controller.assignStudents);
router.put('/teachers/:id/students/range', controller.assignStudentsByRange);

router.get('/departments', controller.listDepartments);
router.post('/departments', controller.createDepartment);
router.put('/departments/:id', controller.updateDepartment);
router.delete('/departments/:id', controller.deleteDepartment);

router.get('/points', controller.getPointConfig);
router.post('/points', controller.createPointConfig);
router.put('/points/:id', controller.updatePointConfig);
router.delete('/points/:id', controller.deletePointConfig);

router.post('/admins', controller.createAdmin);
router.get('/admin-requests', controller.getAdminRequests);
router.put('/admin-requests/:id/approve', controller.approveAdminRequest);
router.put('/admin-requests/:id/reject', controller.rejectAdminRequest);

export default router;
