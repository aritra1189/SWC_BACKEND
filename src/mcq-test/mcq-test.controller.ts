import { Controller, Get, Post, Body, Patch, Param, UseGuards, Query, Put, UseInterceptors, UploadedFile, ParseFilePipe } from '@nestjs/common';
import { McqTestService } from './mcq-test.service';
import { CreateMcqTestDto, UpdateMcqTestDto, McqTestPaginationDto } from './dto/create-mcq-test.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ContentAccessGuard } from 'src/auth/guards/content-access.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { ContentType } from 'src/auth/decorators/content-type.decorator';
import { UserRole } from 'src/enum';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('mcq-test')
export class McqTestController {
  constructor(private readonly mcqTestService: McqTestService) { }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateMcqTestDto) {
    return this.mcqTestService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query() dto: McqTestPaginationDto) {
    return this.mcqTestService.findAll(dto);
  }


  @Get('user')
  findByUser(@Query() dto: McqTestPaginationDto) {
    return this.mcqTestService.findByUser(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mcqTestService.findOne(id);
  }



  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateMcqTestDto) {
    return this.mcqTestService.update(id, dto);
  }

  @Put('thumbnail/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/McqTest/thumbnails',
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
    const fileData = await this.mcqTestService.findOne(id);
    return this.mcqTestService.thumbnail(file.path, fileData);
  }


}