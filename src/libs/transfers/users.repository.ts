import { Inject, Injectable } from '@nestjs/common';
import { ClientSession, Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { USER_MODEL } from './transfers.constants';

export interface CreateUserData {
  currency: string;
  balance: number;
}

@Injectable()
export class UsersRepository {
  constructor(
    @Inject(USER_MODEL)
    private readonly userModel: Model<User>,
  ) {}

  async create(data: CreateUserData): Promise<UserDocument> {
    const [doc] = await this.userModel.create([data]);
    return doc;
  }

  async findByUserId(
    userId: string,
    session?: ClientSession,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ user_id: userId }, null, { session })
      .exec();
  }

  async debitBalance(
    userId: string,
    amount: number,
    session?: ClientSession,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findOneAndUpdate(
        { user_id: userId, balance: { $gte: amount } },
        {
          $inc: { balance: -amount },
          $set: { last_transaction_at: new Date() },
        },
        { new: true, session },
      )
      .exec();
  }

  async creditBalance(
    userId: string,
    amount: number,
    session?: ClientSession,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findOneAndUpdate(
        { user_id: userId },
        {
          $inc: { balance: amount },
          $set: { last_transaction_at: new Date() },
        },
        { new: true, session },
      )
      .exec();
  }
}
