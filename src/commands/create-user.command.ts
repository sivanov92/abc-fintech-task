import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppConfigModule } from '../libs/config/config.module';
import { MongodbModule } from '../libs/mongodb/mongodb.module';
import { TransfersCoreModule } from '../libs/transfers/transfers.module';
import { UsersService } from '../libs/transfers/users.service';

@Module({
  imports: [AppConfigModule, MongodbModule.forRoot(), TransfersCoreModule],
})
class CreateUserCommandModule {}

async function run(): Promise<void> {
  const [currency, rawBalance] = process.argv.slice(2);

  if (!currency) {
    console.error('Usage: ts-node create-user.command.ts <currency> [balance]');
    process.exit(1);
  }

  const balance = rawBalance !== undefined ? parseFloat(rawBalance) : 0;

  if (isNaN(balance) || balance < 0) {
    console.error('balance must be a non-negative number');
    process.exit(1);
  }

  const app = await NestFactory.createApplicationContext(
    CreateUserCommandModule,
    { logger: ['error'] },
  );

  try {
    const usersService = app.get(UsersService);
    const user = await usersService.createUser({ currency, balance });

    console.log(
      JSON.stringify(
        {
          user_id: user.user_id,
          currency: user.currency,
          balance: user.balance,
          created_at: user.created_at,
        },
        null,
        2,
      ),
    );
  } finally {
    await app.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
