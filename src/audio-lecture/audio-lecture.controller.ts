import { Controller, Get, Post, Body, Patch, Param, UseGuards, Query, Put, UseInterceptors, UploadedFile, ParseFilePipe } from '@nestjs/common';
import { AudioLectureService } from './audio-lecture.service';
import { CreateAudioLectureDto, UpdateAudioLectureDto, AudioLecturePaginationDto, Filter } from './dto/create-audio-lecture.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ContentAccessGuard } from 'src/auth/guards/content-access.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { ContentType } from 'src/auth/decorators/content-type.decorator';
import { UserRole } from 'src/enum';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('audio-lecture')
export class AudioLectureController {
  constructor(private readonly audioLectureService: AudioLectureService) { }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateAudioLectureDto) {
    return this.audioLectureService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query() dto: AudioLecturePaginationDto) {
    return this.audioLectureService.findAll(dto);
  }

  @Get('user')
  findByUser(@Query() dto: Filter) {
    return this.audioLectureService.findByUser(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.audioLectureService.findOne(id);
  }

  @Get('listen/:id')
  @UseGuards(AuthGuard('jwt'), ContentAccessGuard)
  @ContentType('audio')
  listenAudio(@Param('id') id: string) {
    return this.audioLectureService.getAudioContent(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateAudioLectureDto) {
    return this.audioLectureService.update(id, dto);
  }
  @Put('audio/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/AudioLecture',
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
  async audio(
    @Param('id') id: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [],
      }),
    )
    file: Express.Multer.File,
  ) {
    const fileData = await this.audioLectureService.findOne(id);
    return this.audioLectureService.audio(file.path, fileData);
  }

  @Put('thumbnail/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/AudioLecture/thumbnails',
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
    const fileData = await this.audioLectureService.findOne(id);
    return this.audioLectureService.thumbnail(file.path, fileData);
  }


}