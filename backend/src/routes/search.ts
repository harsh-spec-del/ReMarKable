import { Router } from 'express';
import { SearchController } from '../controllers/searchController';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new SearchController();

router.use(authenticate);

router.get('/', controller.search);

export default router;
