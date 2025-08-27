import { Module } from '@nestjs/common';
import { DegreeUniversityService } from './degree-university.service';
import { DegreeUniversityController } from './degree-university.controller';
import { DegreeUniversity } from './entities/degree-university.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([DegreeUniversity]), AuthModule],
  controllers: [DegreeUniversityController],
  providers: [DegreeUniversityService],
})
export class DegreeUniversityModule {}
