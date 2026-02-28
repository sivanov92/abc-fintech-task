import { Module } from '@nestjs/common';
import { TransfersCoreModule } from '../../libs/transfers/transfers.module';
import { TransfersController } from './transfers.controller';

@Module({
  imports: [TransfersCoreModule],
  controllers: [TransfersController],
})
export class TransfersModule {}
