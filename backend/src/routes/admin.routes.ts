import { Router } from 'express';
import { AdminController } from '../controllers/AdminController';
import { authAdmin } from '../middlewares/authAdmin';

const router = Router();

// Protect all admin routes
router.use(authAdmin);

router.post('/repos', AdminController.createRepository);
router.get('/repos', AdminController.listRepositories);
router.put('/repos/:repo/collaborators/:username', AdminController.inviteCollaborator);

export default router;
