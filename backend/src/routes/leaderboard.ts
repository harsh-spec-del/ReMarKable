import { Router } from 'express';
import { LeaderboardController } from '../controllers/leaderboardController';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new LeaderboardController();

router.use(authenticate);

router.get('/', controller.getLeaderboard);
router.get('/top3', controller.getTop3);

export default router;
