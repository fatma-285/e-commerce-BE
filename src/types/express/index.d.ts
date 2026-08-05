import { JwtPayload } from 'jsonwebtoken';
import { User } from 'src/DB/models/user.model';

declare global {
  namespace Express {
    interface Request {
      user?: User;
      decoded?: JwtPayload;
    }
  }
}

export {};