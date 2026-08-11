import { Router } from 'express';
import { AdminController } from '../controllers/adminController';

const router = Router();
const controller = new AdminController();

router.get('/departments', controller.listDepartments);

export default router;
