import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Cache } from 'cache-manager';
import { Account } from 'src/account/entities/account.entity';
import { DefaultStatus, LogType, LoginType, UserRole } from 'src/enum';
import { UserDetail } from 'src/user-details/entities/user-detail.entity';
import { UserPermission } from 'src/user-permissions/entities/user-permission.entity';
import APIFeatures from 'src/utils/apiFeatures.utils';
import { In, Repository } from 'typeorm';
import {
  ForgotPassDto,
  UserLoginDto,
  UserRegisterDto,
} from './dto/login.dto';
import { NodeMailerService } from 'src/node-mailer/node-mailer.service';
import { LoginHistoryService } from 'src/login-history/login-history.service';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    @InjectRepository(Account) private readonly repo: Repository<Account>,
    @InjectRepository(UserPermission)
    private readonly upRepo: Repository<UserPermission>,
    @InjectRepository(UserDetail)
    private readonly userDetailRepo: Repository<UserDetail>,
    private readonly httpService: HttpService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly nodeMailerService: NodeMailerService,
    private readonly loginHistoryService: LoginHistoryService,
  ) { }

  async signIn(loginId: string, password: string) {
    const admin = await this.getUserDetails(loginId, UserRole.ADMIN);
    const comparePassword = await bcrypt.compare(password, admin.password);
    if (!comparePassword) {
      throw new UnauthorizedException('Invalid Credentials');
    }
    // await this.loginHistoryService.recordLogin(admin.id);
    const token = await APIFeatures.assignJwtToken(admin.id, this.jwtService);
    return { token };
  }

  async userRegister(dto: UserRegisterDto) {
    const checkUser = await this.repo
      .createQueryBuilder('account')
      .where('account.email = :email AND account.roles = :roles', {
        email: dto.email,
        roles: UserRole.USER,
      })
      .getOne();
    if (checkUser) {
      throw new ConflictException(
        'EmailId already exists with another account!',
      );
    }
    const accObj = Object.create({
      email: dto.email,
      password: await bcrypt.hash(dto.password, 10),
      roles: UserRole.USER,
    });
    const account = await this.repo.save(accObj);

    const udObj = Object.create({
      accountId: account.id,
      name: dto.name,
    });
    this.userDetailRepo.save(udObj);

    const token = await APIFeatures.assignJwtToken(account.id, this.jwtService);

    return { account, token };
  }

  async userLogin(dto: UserLoginDto) {
    const user = await this.repo
      .createQueryBuilder('account')
      .leftJoinAndSelect('account.userDetail', 'userDetail')
      .where(
        'account.email = :email AND account.roles = :roles AND account.status = :status',
        {
          email: dto.email,
          roles: UserRole.USER,
          status: DefaultStatus.ACTIVE,
        },
      )
      .getOne();
    if (!user) {
      throw new NotFoundException(
        'EmailId does not exists. Please register first!',
      );
    }
    const comparePassword = await bcrypt.compare(dto.password, user.password);
    if (!comparePassword) {
      throw new NotFoundException('password mismatched!!');
    }
    await this.loginHistoryService.recordLogin(user.id, dto.ip);
    const token = await APIFeatures.assignJwtToken(user.id, this.jwtService);
    return { token: token, name: user.userDetail['name'] };
  }

  async userForgotPass(dto: ForgotPassDto) {
    const user = await this.repo
      .createQueryBuilder('account')
      .where(
        'account.email = :email AND account.roles = :roles AND account.status = :status',
        {
          email: dto.email,
          roles: UserRole.USER,
          status: DefaultStatus.ACTIVE,
        },
      )
      .getOne();
    if (!user) {
      throw new NotFoundException(
        'Email does not exist. Please register first!',
      );
    }
    const otp = 783200;
    // const otp = Math.floor(1000 + Math.random() * 9000).toString();
    await this.cacheManager.set(dto.email, otp, 15 * 60 * 1000);
    // await this.nodeMailerService.sendOtpInEmail(dto.email, otp);

    return { email: dto.email, message: 'OTP sent to your email address' };
  }

  async verifyOtp(email: string, otp: number) {
    const storedOtp = await this.cacheManager.get<number>(email);
    if (storedOtp !== otp) {
      throw new BadRequestException('Invalid or expired OTP');
    }
    return { matched: true, message: 'OTP Macthed.' };
  }

  async resetPassword(dto: ForgotPassDto) {
    const user = await this.repo
      .createQueryBuilder('account')
      .where(
        'account.email = :email AND account.roles = :roles AND account.status = :status',
        {
          email: dto.email,
          roles: UserRole.USER,
          status: DefaultStatus.ACTIVE,
        },
      )
      .getOne();
    if (!user) {
      throw new NotFoundException(
        'Email does not exist. Please register first!',
      );
    }
    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    user.password = hashedPassword;

    await this.repo.save(user);
    await this.cacheManager.del(dto.email);

    return { message: 'Password reset successfully' };
  }

  validate(id: string) {
    return this.getUserDetails(id);
  }

  findPermission(accountId: string) {
    return this.getPermissions(accountId);
  }

  private getPermissions = async (accountId: string): Promise<any> => {
    let result = await this.cacheManager.get('userPermission' + accountId);
    if (!result) {
      result = await this.upRepo.find({
        relations: ['permission', 'menu'],
        where: { accountId, status: true },
      });
      this.cacheManager.set(
        'userPermission' + accountId,
        result,
        7 * 24 * 60 * 60 * 1000,
      );
    }
    return result;
  };

  private getUserDetails = async (
    id: string,
    role?: UserRole,
  ): Promise<any> => {
    const query = this.repo
      .createQueryBuilder('account')
      .leftJoinAndSelect('account.userDetail', 'userDetail')
      .leftJoinAndSelect('account.staffDetail', 'staffDetail');
    if (!role && role == UserRole.USER) {
      query.where('account.roles = :roles', { roles: UserRole.USER });
    }
    if (!role && role == UserRole.ADMIN) {
      query.where('account.roles IN (:...roles)', {
        roles: [UserRole.ADMIN, UserRole.STAFF],
      });
    }
    const result = await query
      .andWhere('account.id = :id OR account.phoneNumber = :phoneNumber', {
        id: id,
        phoneNumber: id,
      })
      .getOne();
    if (!result) {
      throw new UnauthorizedException('Account not found!');
    }
    return result;
  };

  async logout(accountId: string, ip: string) {
    await this.loginHistoryService.recordLogout(accountId, ip);
    // await this.cacheManager.del(accountId);
    return { message: 'Logged out successfully' };
  }
}
