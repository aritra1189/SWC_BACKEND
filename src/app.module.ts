import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AccountModule } from './account/account.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ContactUsModule } from './contact-us/contact-us.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { FaqsModule } from './faqs/faqs.module';
import { MenusModule } from './menus/menus.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PagesModule } from './pages/pages.module';
import { PermissionsModule } from './permissions/permissions.module';
import { SettingsModule } from './settings/settings.module';
import { UserDetailsModule } from './user-details/user-details.module';
import { UserPermissionsModule } from './user-permissions/user-permissions.module';
import { LanguagesModule } from './languages/languages.module';
import { NodeMailerModule } from './node-mailer/node-mailer.module';
import { StaffDetailsModule } from './staff-details/staff-details.module';
import { PaymentHistoryModule } from './payment-history/payment-history.module';
import { BannerModule } from './banner/banner.module';
import { RatingFeedbackModule } from './rating-feedback/rating-feedback.module';
import { NewsModule } from './news/news.module';
import { NoticeModule } from './notice/notice.module';
import { LevelModule } from './level/level.module';
import { BoardModule } from './board/board.module';
import { DegreeModule } from './degree/degree.module';
import { GradeModule } from './grade/grade.module';
import { StreamModule } from './stream/stream.module';
import { UniversityModule } from './university/university.module';
import { SemesterModule } from './semester/semester.module';
import { LevelBoardModule } from './level-board/level-board.module';
import { BoardGradeModule } from './board-grade/board-grade.module';
import { LevelDegreeModule } from './level-degree/level-degree.module';
import { DegreeUniversityModule } from './degree-university/degree-university.module';
import { GradeStreamModule } from './grade-stream/grade-stream.module';
import { StreamSemModule } from './stream-sem/stream-sem.module';
import { UniSemModule } from './uni-sem/uni-sem.module';
import { SubjectModule } from './subject/subject.module';
import { SubjectMasterModule } from './subject-master/subject-master.module';
import { UnitModule } from './unit/unit.module';
import { VideoLectureModule } from './video-lecture/video-lecture.module';
import { AudioLectureModule } from './audio-lecture/audio-lecture.module';
import { StudyMaterialModule } from './study-material/study-material.module';
import { McqTestModule } from './mcq-test/mcq-test.module';

import { CourseModule } from './course/course.module';
import { CourseContentModule } from './course-content/course-content.module';
import { ExamTypeModule } from './exam-type/exam-type.module';
import { ExamModule } from './exam/exam.module';
import { AccessControlModule } from './access-control/access-control.module';
import { UserPurchaseModule } from './user-purchase/user-purchase.module';

import { TestAttemptModule } from './test-attempt/test-attempt.module';
import { Question } from './question/entities/question.entity';
import { QuestionModule } from './question/question.module';
import { QuestionOptionModule } from './question-option/question-option.module';
import { PaymentModule } from './payment/payment.module';
import { TestAnswerModule } from './test-answer/test-answer.module';
import { LoginHistoryModule } from './login-history/login-history.module';


@Module({
  imports: [
    ConfigModule.forRoot(),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'), // Path to your uploads directory
      serveRoot: '/uploads', // The URL path to access the files
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.SWC_DB_HOST,
      port: Number(process.env.SWC_DB_PORT),
      username: process.env.SWC_USER_NAME,
      password: process.env.SWC_DB_PASS,
      database: process.env.SWC_DB_NAME,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false,
    }),
    CacheModule.register({
      isGlobal: true,
    }),
    AuthModule,
    AccountModule,
    DashboardModule,
    FaqsModule,
    SettingsModule,
    MenusModule,
    NotificationsModule,
    PermissionsModule,
    UserPermissionsModule,
    UserDetailsModule,
    PagesModule,
    ContactUsModule,
    LanguagesModule,
    NodeMailerModule,
    StaffDetailsModule,
    PaymentHistoryModule,
    BannerModule,
    RatingFeedbackModule,
    NewsModule,
    NoticeModule,
    LevelModule,
    BoardModule,
    DegreeModule,
    GradeModule,
    StreamModule,
    UniversityModule,
    SemesterModule,
    LevelBoardModule,
    BoardGradeModule,
    LevelDegreeModule,
    DegreeUniversityModule,
    GradeStreamModule,
    StreamSemModule,
    UniSemModule,
    SubjectModule,
    SubjectMasterModule,
    UnitModule,
    VideoLectureModule,
    AudioLectureModule,
    StudyMaterialModule,
    McqTestModule,

    CourseModule,
    CourseContentModule,
    ExamTypeModule,
    ExamModule,
    AccessControlModule,
    UserPurchaseModule,

    TestAttemptModule,
    QuestionModule,
    QuestionOptionModule,
    PaymentModule,
    TestAnswerModule,
    LoginHistoryModule

  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
