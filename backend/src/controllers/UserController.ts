import { Request, Response } from 'express';
import { GitHubService } from '../services/GitHubService';

export class UserController {
  static checkInvitations = async (req: Request, res: Response) => {
    try {
      const accessToken = req.user?.accessToken;
      if (!accessToken) return res.status(401).json({ error: 'No GitHub auth context' });

      const invitations = await GitHubService.listUserInvitations(accessToken);
      res.json(invitations);
    } catch (error: any) {
      console.error('Error fetching invitations:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to fetch invitations' });
    }
  };

  static acceptInvitation = async (req: Request, res: Response) => {
    try {
      const accessToken = req.user?.accessToken;
      if (!accessToken) return res.status(401).json({ error: 'No GitHub auth context' });

      const invitationId = req.params.invitationId as string;
      const result = await GitHubService.acceptInvitation(accessToken, invitationId);
      res.json(result);
    } catch (error: any) {
      console.error('Error accepting invitation:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to accept invitation' });
    }
  };

  static listAccessibleRepos = async (req: Request, res: Response) => {
    try {
      const accessToken = req.user?.accessToken;
      if (!accessToken) return res.status(401).json({ error: 'No GitHub auth context' });

      const repos = await GitHubService.listUserAccessibleRepos(accessToken);
      res.json(repos);
    } catch (error: any) {
      console.error('Error fetching accessible repos:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to list user repositories' });
    }
  };

  static uploadFiles = async (req: Request, res: Response) => {
    try {
      // Stub for upload component functionality.
      // E.g., handling extracted ZIP files here using multer and uploading to GitHub via the Tree/Commit API.
      const { repofilename, owner, repo, folderPath } = req.body;
      const files = req.files; // processed by multer

      res.status(200).json({ message: 'Upload endpoint placeholder', receivedFiles: (files as any)?.length || 0 });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to upload files' });
    }
  };
}
