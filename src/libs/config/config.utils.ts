import { ConfigService } from '@nestjs/config';

export function requireEnvVars(
  configService: ConfigService,
  keys: string[],
): void {
  const missing = keys.filter((key) => !configService.get(key));

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`,
    );
  }
}
