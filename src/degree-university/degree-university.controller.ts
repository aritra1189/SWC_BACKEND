import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { DegreeUniversityService } from './degree-university.service';
import { CreateDegreeUniversityDto } from './dto/create-degree-university.dto';
import { UpdateDegreeUniversityDto } from './dto/update-degree-university.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from 'src/enum';

@Controller('degree-university')
export class DegreeUniversityController {
  constructor(
    private readonly degreeUniversityService: DegreeUniversityService,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateDegreeUniversityDto) {
    return this.degreeUniversityService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.degreeUniversityService.findAll();
  }

  @Get(':degreeId')
  findByUser(@Param('degreeId') degreeId: string) {
    return this.degreeUniversityService.findByUser(degreeId);
  }

  @Delete('remove/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.degreeUniversityService.remove(id);
  }
}
