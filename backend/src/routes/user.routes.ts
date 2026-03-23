import { Router } from 'express';
import multer from 'multer';
import { UserController } from '../controllers/UserController';
import { authUser } from '../middlewares/authUser';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.use(authUser);

router.get('/invitations', UserController.checkInvitations);
router.post('/invitations/:invitationId/accept', UserController.acceptInvitation);

router.get('/repos', UserController.listAccessibleRepos);
router.post('/upload', upload.array('files'), UserController.uploadFiles);

export default router;
