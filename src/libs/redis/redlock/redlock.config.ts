export const REDLOCK_CONFIG = 'REDLOCK_CONFIG';

export interface RedlockConfig {
  driftFactor: number;
  retryCount: number;
  retryDelay: number;
  retryJitter: number;
}
