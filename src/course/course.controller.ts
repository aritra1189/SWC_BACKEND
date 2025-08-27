import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { CourseService } from './course.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/create-course.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { DefaultStatus } from '../enum';

@Controller('course')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.courseService.create(createCourseDto);
  }

  @Get()
  findAll(@Query('status') status?: DefaultStatus) {
    return this.courseService.findAll(status);
  }

  @Get('free')
  getFreeCourses() {
    return this.courseService.getFreeCourses();
  }

  @Get('paid')
  getPaidCourses() {
    return this.courseService.getPaidCourses();
  }

  @Get('search')
  searchCourses(@Query('q') query: string) {
    return this.courseService.searchCourses(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.courseService.findOne(id);
  }

  @Get(':id/access')
  @UseGuards(JwtAuthGuard)
  checkUserAccess(
    @Param('id') courseId: string,
    @CurrentUser() user: any
  ) {
    return this.courseService.checkUserAccess(user.id, courseId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateCourseDto: UpdateCourseDto
  ) {
    return this.courseService.update(id, updateCourseDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.courseService.remove(id);
  }
}