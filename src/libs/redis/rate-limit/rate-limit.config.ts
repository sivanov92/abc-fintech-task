export const RATE_LIMIT_CONFIG = 'RATE_LIMIT_CONFIG';

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}
