import { Request, Response } from 'express';
import axios from 'axios';
import jwt from 'jsonwebtoken';

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID || '';
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET || '';
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
const SUPER_ADMIN_USERNAME = process.env.SUPER_ADMIN_USERNAME || 'sendaslicitacoes';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

export class AuthController {
  static githubLogin = (req: Request, res: Response) => {
    const redirectUri = `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/auth/github/callback`;
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${redirectUri}&scope=repo user`;
    res.redirect(githubAuthUrl);
  };

  static githubCallback = async (req: Request, res: Response) => {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'No code provided' });
    }

    try {
      // 1. Get Access Token
      const tokenResponse = await axios.post(
        'https://github.com/login/oauth/access_token',
        {
          client_id: GITHUB_CLIENT_ID,
          client_secret: GITHUB_CLIENT_SECRET,
          code,
        },
        { headers: { Accept: 'application/json' } }
      );

      const accessToken = tokenResponse.data.access_token;

      if (!accessToken) {
        return res.redirect(`${FRONTEND_URL}/login?error=auth_failed`);
      }

      // 2. Get User Info
      const userResponse = await axios.get('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const username = userResponse.data.login;
      
      // 3. Determine Role
      const role = username === SUPER_ADMIN_USERNAME ? 'admin' : 'user';

      // 4. Create JWT Cookie (contains the Github access token as well so we can act on behalf of the user later)
      const token = jwt.sign(
        { username, role, accessToken },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.redirect(`${FRONTEND_URL}/`);
    } catch (error) {
      console.error('GitHub Auth Error:', error);
      res.redirect(`${FRONTEND_URL}/login?error=auth_failed`);
    }
  };

  static getCurrentUser = (req: Request, res: Response) => {
    try {
      const token = req.cookies.token;
      if (!token) return res.status(401).json({ error: 'Not authenticated' });

      // Only decode, verify could be done via middleware, but doing here for simplicity
      const decoded = jwt.verify(token, JWT_SECRET) as { username: string, role: string };
      res.json({ username: decoded.username, role: decoded.role });
    } catch (error) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  static logout = (req: Request, res: Response) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
  };
}
