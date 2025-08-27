import { Module } from '@nestjs/common';
import { StreamSemService } from './stream-sem.service';
import { StreamSemController } from './stream-sem.controller';
import { StreamSem } from './entities/stream-sem.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([StreamSem]), AuthModule],
  controllers: [StreamSemController],
  providers: [StreamSemService],
})
export class StreamSemModule {}
