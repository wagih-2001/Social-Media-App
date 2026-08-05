import express, { Express, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/config.service';
import { corsOptions } from './Utils/cors/cors';
import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';
import {
  globalErrorHandler,
  NotFoundException
} from './Utils/response/error.response';
import { authController } from './Modules';
import connectDB from './DB/connections';

const limiter: RateLimitRequestHandler = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 50, // Limit each IP to 50 requests per windowMs
  message: {
    status: 429,
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: 'draft-8', // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false // Disable the `X-RateLimit-*` headers
});
export const boostrap = async (): Promise<void> => {
  const app: Express = express();
  app.use(helmet(), limiter, cors(corsOptions));
  app.use(express.json());
  await connectDB();

  app.get('/', (req: Request, res: Response) => {
    return res.status(200).json({
      status: 200,
      message: `Welcome to ${env.APPLICATION_NAME} API`
    });
  });

  app.use('/api/v1/auth', authController);

  app.use((req: Request, res: Response) => {
    throw new NotFoundException('Route not found');
  });
  app.use(globalErrorHandler);

  app.listen(env.PORT, () => {
    console.log(`Server is running on http://127.0.0.1:${env.PORT}`);
  });
};
