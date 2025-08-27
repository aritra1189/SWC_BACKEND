import { Controller, Get, Post, Body, Patch, Param, UseGuards, Query, Put, UseInterceptors, UploadedFile, ParseFilePipe } from '@nestjs/common';
import { VideoLectureService } from './video-lecture.service';
import { CreateVideoLectureDto, Filter, UpdateVideoLectureDto, VideoLecturePaginationDto } from './dto/create-video-lecture.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ContentAccessGuard } from 'src/auth/guards/content-access.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { ContentType } from 'src/auth/decorators/content-type.decorator';
import { UserRole } from 'src/enum';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('video-lecture')
export class VideoLectureController {
  constructor(private readonly videoLectureService: VideoLectureService) { }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateVideoLectureDto) {
    return this.videoLectureService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query() dto: VideoLecturePaginationDto) {
    return this.videoLectureService.findAll(dto);
  }

  @Get('user')
  findByUser(@Query() dto: Filter) {
    return this.videoLectureService.findByUser(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.videoLectureService.findOne(id);
  }

  @Get('watch/:id')
  watchVideo(@Param('id') id: string) {
    return this.videoLectureService.findOne(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateVideoLectureDto) {
    return this.videoLectureService.update(id, dto);
  }

  @Put('thumbnail/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/VideoLecture/thumbnails',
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
    const fileData = await this.videoLectureService.findOne(id);
    return this.videoLectureService.thumbnail(file.path, fileData);
  }

}