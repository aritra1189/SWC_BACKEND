import { Module } from '@nestjs/common';
import { LevelDegreeService } from './level-degree.service';
import { LevelDegreeController } from './level-degree.controller';
import { LevelDegree } from './entities/level-degree.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([LevelDegree]), AuthModule],
  controllers: [LevelDegreeController],
  providers: [LevelDegreeService],
})
export class LevelDegreeModule {}
