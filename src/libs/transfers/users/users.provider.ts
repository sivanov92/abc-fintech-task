import { FactoryProvider } from '@nestjs/common';
import { Connection, Model } from 'mongoose';
import { MONGOOSE_CONNECTION } from '../../mongodb/mongodb.constants';
import { User, UserSchema } from '../schemas/user.schema';
import { USER_MODEL } from '../transfers.constants';

export const UserModelProvider: FactoryProvider<Model<User>> = {
  provide: USER_MODEL,
  useFactory: (connection: Connection): Model<User> => {
    return connection.model(User.name, UserSchema);
  },
  inject: [MONGOOSE_CONNECTION],
};
