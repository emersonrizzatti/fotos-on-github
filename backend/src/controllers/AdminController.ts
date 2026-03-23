import { Request, Response } from 'express';
import { GitHubService } from '../services/GitHubService';

export class AdminController {
  static createRepository = async (req: Request, res: Response) => {
    try {
      const { name, description, isPrivate } = req.body;
      if (!name) return res.status(400).json({ error: 'Name is required' });

      const repo = await GitHubService.createRepository(name, description, isPrivate);
      res.status(201).json(repo);
    } catch (error: any) {
      console.error('Error creating repo:', error?.response?.data || error.message);
      res.status(500).json({ error: 'Failed to create repository' });
    }
  };

  static listRepositories = async (req: Request, res: Response) => {
    try {
      const repos = await GitHubService.listAdminRepositories();
      res.json(repos);
    } catch (error: any) {
      console.error('Error listing repos:', error?.response?.data || error.message);
      res.status(500).json({ error: 'Failed to list repositories' });
    }
  };

  static inviteCollaborator = async (req: Request, res: Response) => {
    try {
      const repo = req.params.repo as string;
      const username = req.params.username as string;
      const owner = process.env.SUPER_ADMIN_USERNAME || '';
      
      const invitation = await GitHubService.inviteCollaborator(owner, repo, username);
      res.json(invitation);
    } catch (error: any) {
      console.error('Error inviting collaborator:', error?.response?.data || error.message);
      res.status(500).json({ error: 'Failed to invite collaborator' });
    }
  };
}
