import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class MobLoginDto {
  @IsNotEmpty()
  loginId: string;

  @IsNotEmpty()
  deviceId: string;
}

export class WebLoginDto {
  @IsNotEmpty()
  loginId: string;
}

export class OtpDto {
  @IsNotEmpty()
  loginId: string;

  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  otp: number;
}

export class SigninDto {
  @IsNotEmpty()
  loginId: string;
}

export class AdminSigninDto {
  @IsNotEmpty()
  loginId: string;

  @IsOptional()
  password: string;
}

export class UserLoginDto {
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(50)
  email: string;

  @IsNotEmpty()
  password: string;

  @IsOptional()
  @IsString()
  ip: string;
}

export class UserRegisterDto {
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(50)
  email: string;

  @IsNotEmpty()
  password: string;

  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(50)
  name: string;
}

export class ForgotPassDto {
  @IsOptional()
  @MinLength(0)
  @MaxLength(50)
  email: string;

  @IsOptional()
  newPassword: string;
}

export class VerifyOtpDto {
  @IsOptional()
  @MinLength(0)
  @MaxLength(50)
  email: string;

  @IsNotEmpty()
  @Type(() => Number)
  otp: number;
}

export class SendOtpEmailDto {
  @IsNotEmpty()
  @MinLength(2)
  email: string;
}

export class VerifyMailOtpDto {
  @IsOptional()
  @MinLength(0)
  @MaxLength(50)
  email: string;

  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  otp: number;
}
