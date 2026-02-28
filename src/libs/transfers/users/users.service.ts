import { Injectable } from '@nestjs/common';
import { UserDocument } from '../schemas/user.schema';
import { CreateUserData, UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async createUser(data: CreateUserData): Promise<UserDocument> {
    return this.usersRepository.create(data);
  }
}
