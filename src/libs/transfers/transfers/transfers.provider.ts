import { FactoryProvider } from '@nestjs/common';
import { Connection, Model } from 'mongoose';
import { MONGOOSE_CONNECTION } from '../../mongodb/mongodb.constants';
import { Transfer, TransferSchema } from '../schemas/transfer.schema';
import { TRANSFER_MODEL } from '../transfers.constants';

export const TransferModelProvider: FactoryProvider<Model<Transfer>> = {
  provide: TRANSFER_MODEL,
  useFactory: (connection: Connection): Model<Transfer> => {
    return connection.model(Transfer.name, TransferSchema);
  },
  inject: [MONGOOSE_CONNECTION],
};
