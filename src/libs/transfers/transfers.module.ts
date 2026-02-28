import { Module } from '@nestjs/common';
import { TransferModelProvider } from './transfers.provider';
import { TransfersRepository } from './transfers.repository';
import { TransfersService } from './transfers.service';
import { UserModelProvider } from './users.provider';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

@Module({
  providers: [
    TransferModelProvider,
    UserModelProvider,
    TransfersRepository,
    UsersRepository,
    TransfersService,
    UsersService,
  ],
  exports: [TransfersService, UsersService],
})
export class TransfersCoreModule {}
