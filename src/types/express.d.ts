import type { HUserDocument } from '../DB/Models/user.model';
import type { JwtPayload } from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      user?: HUserDocument;

      decoded?: JwtPayload;
    }
  }
}

export {};
