import { Body, Controller, Ip, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  AdminSigninDto,
  ForgotPassDto,
  UserLoginDto,
  UserRegisterDto,
  VerifyOtpDto,
} from './dto/login.dto';
import { CurrentUser } from './decorators/current-user.decorator';
import { Account } from 'src/account/entities/account.entity';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('admin/login')
  signin(@Body() dto: AdminSigninDto) {
    return this.authService.signIn(dto.loginId, dto.password);
  }

  @Post('user/login')
  userLogin(@Body() dto: UserLoginDto, @Ip() ip: string) {
    dto.ip = ip;
    return this.authService.userLogin(dto);
  }

  @Post('user/register')
  userRegister(@Body() dto: UserRegisterDto) {
    return this.authService.userRegister(dto);
  }

  @Post('user/forgotPass')
  userForgotPass(@Body() dto: ForgotPassDto) {
    return this.authService.userForgotPass(dto);
  }

  @Post('user/verify')
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto.email, dto.otp);
  }

  @Post('resetPass')
  resetPassword(@Body() dto: ForgotPassDto) {
    return this.authService.resetPassword(dto);
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt'))
  logout(@CurrentUser() account: Account, @Ip() ip: string) {
    const accountId = account.id;
    return this.authService.logout(accountId, ip);
  }
}
