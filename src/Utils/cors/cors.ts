import { CorsOptions } from 'cors';
import { env } from '../../config/config.service';

const WHITE_LISTED_URLS: string[] = env.WHITE_LISTED_URLS.split(',');

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      // Curl or postman
      return callback(null, true);
    }
    if (WHITE_LISTED_URLS.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error('Not allowed by CORS'));
    }
  }
};
