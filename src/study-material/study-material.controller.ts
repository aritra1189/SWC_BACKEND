import { Controller, Get, Post, Body, Patch, Param, UseGuards, Query, Put, UseInterceptors, UploadedFile, ParseFilePipe } from '@nestjs/common';
import { StudyMaterialService } from './study-material.service';
import { CreateStudyMaterialDto, UpdateStudyMaterialDto, StudyMaterialPaginationDto } from './dto/create-study-material.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ContentAccessGuard } from 'src/auth/guards/content-access.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { ContentType } from 'src/auth/decorators/content-type.decorator';
import { UserRole } from 'src/enum';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('study-material')
export class StudyMaterialController {
  constructor(private readonly studyMaterialService: StudyMaterialService) { }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateStudyMaterialDto) {
    return this.studyMaterialService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query() dto: StudyMaterialPaginationDto) {
    return this.studyMaterialService.findAll(dto);
  }

  @Get('user')
  findByUser(@Query() dto: StudyMaterialPaginationDto) {
    return this.studyMaterialService.findByUser(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.studyMaterialService.findOne(id);
  }

  @Get('read/:id')
  @UseGuards(AuthGuard('jwt'), ContentAccessGuard)
  @ContentType('study')
  downloadMaterial(@Param('id') id: string) {
    return this.studyMaterialService.getStudyContent(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateStudyMaterialDto) {
    return this.studyMaterialService.update(id, dto);
  }

  @Put('pdf/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/SyllabusPdf',
        filename: (req, file, callback) => {
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          return callback(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async pdf(
    @Param('id') id: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [],
      }),
    )
    file: Express.Multer.File,
  ) {
    const fileData = await this.studyMaterialService.findOne(id);
    return this.studyMaterialService.pdf(file.path, fileData);
  }

  @Put('thumbnail/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/StudyMaterial/thumbnails',
        filename: (req, file, callback) => {
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          return callback(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async thumbnail(
    @Param('id') id: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [],
      }),
    )
    file: Express.Multer.File,
  ) {
    const fileData = await this.studyMaterialService.findOne(id);
    return this.studyMaterialService.thumbnail(file.path, fileData);
  }




}