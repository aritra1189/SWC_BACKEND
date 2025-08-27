import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { PermissionAction, UserRole } from 'src/enum';
import { LanguageDto } from './dto/language.dto';
import { LanguagesService } from './languages.service';
import { CommonPaginationDto } from 'src/common/dto/common-pagination.dto';
import { CheckPermissions } from 'src/auth/decorators/permissions.decorator';

@Controller('languages')
export class LanguagesController {
  constructor(private readonly languagesService: LanguagesService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard, )
  @Roles(...Object.values(UserRole))
  @CheckPermissions([PermissionAction.CREATE, 'language'])
  create(@Body() dto: LanguageDto) {
    return this.languagesService.create(dto);
  }

  @Get('all')
  find(@Query() dto: CommonPaginationDto) {
    return this.languagesService.find(dto);
  }
  
  @Get('user')
  findByUser() {
    return this.languagesService.findByUser();
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(...Object.values(UserRole))
  @CheckPermissions([PermissionAction.DELETE, 'language'])
  remove(@Param('id') id: string) {
    return this.languagesService.remove(id);
  }
}
