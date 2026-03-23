import { Router } from 'express';
import { GalleryController } from '../controllers/GalleryController';
import { authUser } from '../middlewares/authUser';

const router = Router();

// Viewing a gallery requires some auth context (either User or Admin, assuming 'authUser' is sufficient if it wraps around generic session that both roles share)
// For now, authUser means any logged in github user
router.use(authUser);

router.get('/:owner/:repo/tree', GalleryController.getRepositoryTree);

export default router;
