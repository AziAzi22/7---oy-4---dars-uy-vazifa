import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateAuthInput } from './dto/create-auth.input';
import { InjectRepository } from '@nestjs/typeorm';
import { Auth } from './entities/auth.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { sendMessage } from 'src/utils/email-sender';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Auth) private readonly authRepo: Repository<Auth>,
    private readonly jwtService: JwtService,
  ) {}

  // register

  async register(
    createAuthInput: CreateAuthInput,
  ): Promise<{ message: string }> {
    const { username, email, password } = createAuthInput;

    const exists = await this.authRepo.findOne({
      where: [{ username }, { email }],
    });

    const hash = await bcrypt.hash(password, 14);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpTime = new Date(Date.now() + 5 * 60 * 1000);

    if (exists) {
      throw new BadRequestException('User name or email already exists');
    }

    const user = this.authRepo.create({
      username,
      email,
      password: hash,
      otp,
      otpTime,
      role: 'user',
    });

    await this.authRepo.save(user);

    await sendMessage(email, otp);

    return {
      message:
        'User registered successfully, please check your email and verify',
    };
  }

  // verify

  async verify(email: string, otp: string): Promise<{ token: string }> {
    const foundedUser = await this.authRepo.findOne({
      where: { email },
    });

    if (!foundedUser) {
      throw new BadRequestException('Email not registered');
    }


    if (!foundedUser.otpTime || new Date() > foundedUser.otpTime) {
      throw new BadRequestException('OTP expired');
    }

    if (foundedUser.otp !== otp) {
      throw new BadRequestException('Wrong OTP');
    }

    foundedUser.otp = null;
    foundedUser.otpTime = null;
    foundedUser.isVerified = true;

    await this.authRepo.save(foundedUser);

    const payload = {
      id: foundedUser.id,
      email: foundedUser.email,
      role: foundedUser.role,
    };

    const token = this.jwtService.sign(payload);

    return { token };
  }

  async login(email: string, password: string): Promise<{ token: string }> {
    const foundedUser = await this.authRepo.findOne({ where: { email } });

    if (!foundedUser) throw new BadRequestException('Email not registered');

    const compare = await bcrypt.compare(password, foundedUser.password);

    if (!compare) throw new BadRequestException('Wrong password');

    if (!foundedUser.isVerified) {
      throw new BadRequestException('Email not verified');
    }

    const payload = {
      id: foundedUser.id,
      email: foundedUser.email,
      role: foundedUser.role,
    };

    const token = this.jwtService.sign(payload);

    return { token };
  }

  // forgot password

  async forgotPassword(email: string, otp: string, newPassword: string) {
    const user = await this.authRepo.findOne({ where: { email } });

    if (!user) throw new BadRequestException('Email not registered');

    if (!user.isVerified) throw new BadRequestException('User not verified');

    if (!user.otpTime || new Date() > user.otpTime)
      throw new BadRequestException('OTP expired');

    if (user.otp !== otp) throw new BadRequestException('Wrong OTP');

    const temp = await bcrypt.hash(newPassword, 14);
    user.password = temp;
    user.otp = null;
    user.otpTime = null;

    await this.authRepo.save(user);

    return { message: 'Password changed' };
  }

  // resend otp

  async resendOtp(email: string) {
    const user = await this.authRepo.findOne({ where: { email } });

    if (!user) throw new BadRequestException('Email not registered');

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpTime = new Date(Date.now() + 5 * 60 * 1000);

    user.otp = otp;
    user.otpTime = otpTime;

    await sendMessage(email, otp);
    await this.authRepo.save(user);
    return { message: 'OTP sent successfully' };
  }
}
