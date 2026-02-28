import { Module } from '@nestjs/common';
import { TransfersModule } from './apps/transfers/transfers.module';
import { AppConfigModule } from './libs/config/config.module';
import { MongodbModule } from './libs/mongodb/mongodb.module';
import { RedisModule } from './libs/redis/redis.module';

@Module({
  imports: [
    AppConfigModule,
    MongodbModule.forRoot(),
    RedisModule.forRoot(),
    TransfersModule,
  ],
})
export class AppModule {}
