import { Module } from '@nestjs/common';
import { GradeStreamService } from './grade-stream.service';
import { GradeStreamController } from './grade-stream.controller';
import { GradeStream } from './entities/grade-stream.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([GradeStream]), AuthModule],
  controllers: [GradeStreamController],
  providers: [GradeStreamService],
})
export class GradeStreamModule {}
