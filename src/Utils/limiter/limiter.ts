import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';
export const limiter: RateLimitRequestHandler = rateLimit({
  // 15 minutes
  windowMs: 15 * 60 * 1000,
  // Limit each IP to 50 requests per windowMs
  limit: 50,
  message: {
    status: 429,
    message: 'Too many requests from this IP, please try again later.'
  },
  // Return rate limit info in the `RateLimit-*` headers
  standardHeaders: 'draft-8',
  // Disable the `X-RateLimit-*` headers
  legacyHeaders: false
});
