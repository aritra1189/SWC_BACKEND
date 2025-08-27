import { Module } from '@nestjs/common';
import { UniversityService } from './university.service';
import { UniversityController } from './university.controller';
import { University } from './entities/university.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([University]), AuthModule],
  controllers: [UniversityController],
  providers: [UniversityService],
})
export class UniversityModule {}
