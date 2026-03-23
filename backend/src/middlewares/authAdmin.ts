import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
const SUPER_ADMIN_USERNAME = process.env.SUPER_ADMIN_USERNAME || 'sendaslicitacoes';

export const authAdmin = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: 'No token provided' });

    const decoded = jwt.verify(token, JWT_SECRET) as { username: string, role: string };
    
    if (decoded.role !== 'admin' || decoded.username !== SUPER_ADMIN_USERNAME) {
      return res.status(403).json({ error: 'Requires admin privileges' });
    }

    req.user = decoded; // we'll need to extend Request type
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
