import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';

const router = Router();

router.get('/github', AuthController.githubLogin);
router.get('/github/callback', AuthController.githubCallback);
router.get('/me', AuthController.getCurrentUser);
router.post('/logout', AuthController.logout);

export default router;
