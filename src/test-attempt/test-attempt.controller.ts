import { Controller, Get, Post, Body, Patch, Param, UseGuards, Query, Put } from '@nestjs/common';
import { TestAttemptService } from './test-attempt.service';
import { CreateTestAttemptDto, SaveAnswerDto, TestAttemptPaginationDto } from './dto/create-test-attempt.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ContentAccessGuard } from 'src/auth/guards/content-access.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { ContentType } from 'src/auth/decorators/content-type.decorator';
import { UserRole } from 'src/enum';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { Account } from 'src/account/entities/account.entity';

@Controller('test-attempt')
export class TestAttemptController {
  constructor(private readonly testAttemptService: TestAttemptService) { }

  @Post('start')
  @UseGuards(AuthGuard('jwt'), ContentAccessGuard)
  @ContentType('mcq')
  startTest(@Body() dto: CreateTestAttemptDto, @CurrentUser() user: Account) {
    dto.userId = user.id;
    return this.testAttemptService.startTest(dto);
  }

  @Get(':id/question/:questionNumber')
  @UseGuards(AuthGuard('jwt'))
  getQuestion(@Param('id') id: string, @Param('questionNumber') questionNumber: number) {
    return this.testAttemptService.getQuestionByNumber(id, questionNumber);
  }

  @Post(':id/answer')
  @UseGuards(AuthGuard('jwt'))
  saveAnswer(@Param('id') id: string, @Body() dto: SaveAnswerDto) {
    return this.testAttemptService.saveAnswerAndGetNext(id, dto);
  }

  @Post(':id/submit')
  @UseGuards(AuthGuard('jwt'))
  submitTest(@Param('id') id: string) {
    return this.testAttemptService.submitTest(id);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query() dto: TestAttemptPaginationDto) {
    return this.testAttemptService.findAll(dto);
  }

  @Get('user')
  @UseGuards(AuthGuard('jwt'))
  findByUser(@Query() dto: TestAttemptPaginationDto, @CurrentUser() user: Account) {
    dto.userId = user.id;
    return this.testAttemptService.findByUser(dto);
  }

  @Get(':id/results')
  @UseGuards(AuthGuard('jwt'))
  getResults(@Param('id') id: string, @CurrentUser() user: Account) {
    return this.testAttemptService.getDetailedTestResults(id, user.id);
  }

  @Get('my-results/:testId')
  @UseGuards(AuthGuard('jwt'))
  getMyTestResults(@Param('testId') testId: string, @CurrentUser() user: Account) {
    return this.testAttemptService.getMyTestResults(testId, user.id);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  findOne(@Param('id') id: string) {
    return this.testAttemptService.findOne(id);
  }
}