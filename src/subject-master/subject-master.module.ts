import { Module } from '@nestjs/common';
import { SubjectMasterService } from './subject-master.service';
import { SubjectMasterController } from './subject-master.controller';
import { SubjectMaster } from './entities/subject-master.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([SubjectMaster]), AuthModule],
  controllers: [SubjectMasterController],
  providers: [SubjectMasterService],
})
export class SubjectMasterModule {}
