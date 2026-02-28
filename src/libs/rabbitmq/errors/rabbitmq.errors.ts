import { AppError } from '../../shared/errors/app.error';
import { RabbitmqErrorCode } from './rabbitmq-error-codes.enum';

export class RabbitmqError extends AppError {
  private constructor(code: RabbitmqErrorCode, message: string) {
    super(code, message);
  }

  static connectionFailed(host: string, cause?: unknown): never {
    const reason = cause instanceof Error ? `: ${cause.message}` : '';
    throw new RabbitmqError(
      RabbitmqErrorCode.CONNECTION_FAILED,
      `Failed to connect to RabbitMQ at ${host}${reason}`,
    );
  }

  static channelCreationFailed(cause?: unknown): never {
    const reason = cause instanceof Error ? `: ${cause.message}` : '';
    throw new RabbitmqError(
      RabbitmqErrorCode.CHANNEL_CREATION_FAILED,
      `Failed to create RabbitMQ channel${reason}`,
    );
  }
}
