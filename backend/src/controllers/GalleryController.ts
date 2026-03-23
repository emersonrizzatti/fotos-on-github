import { Request, Response } from 'express';
import { GitHubService } from '../services/GitHubService';

export class GalleryController {
  static getRepositoryTree = async (req: Request, res: Response) => {
    try {
      const accessToken = req.user?.accessToken;
      if (!accessToken) return res.status(401).json({ error: 'OAuth token missing' });

      // The structure is GET /api/gallery/:owner/:repo/tree
      // :owner and :repo are strictly needed
      const owner = req.params.owner as string;
      const repo = req.params.repo as string;

      const tree = await GitHubService.getRepositoryTree(accessToken, owner, repo);
      res.json(tree);
    } catch (error: any) {
      console.error('Error fetching tree:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to fetch repository tree' });
    }
  };
}
