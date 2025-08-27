import { Module } from '@nestjs/common';
import { UniSemService } from './uni-sem.service';
import { UniSemController } from './uni-sem.controller';
import { UniSem } from './entities/uni-sem.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([UniSem]), AuthModule],
  controllers: [UniSemController],
  providers: [UniSemService],
})
export class UniSemModule {}
