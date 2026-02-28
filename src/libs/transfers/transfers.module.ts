import { Module } from '@nestjs/common';
import { TransferModelProvider } from './transfers/transfers.provider';
import { TransfersRepository } from './transfers/transfers.repository';
import { TransfersService } from './transfers/transfers.service';
import { UserModelProvider } from './users/users.provider';
import { UsersRepository } from './users/users.repository';
import { UsersService } from './users/users.service';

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
