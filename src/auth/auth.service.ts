import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UserService } from 'src/manager/entities/user/user.service';
import { BcryptService } from 'src/infraestructure/bcrypt/bcrypt.service';
import { EmailService } from 'src/infraestructure/notification/email/email.service';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly bcryptService: BcryptService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
  ) {}

  async login(loginDto: LoginDto) {
    const { username, password } = loginDto;
    const user = await this.userService.findByUsernameOrEmail(
      username,
      username,
    );

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.bcryptService.compare(
      password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const refreshPayload = {
      sub: user.id,
      type: 'refresh',
    };

    return {
      access_token: this.jwtService.sign(payload, { expiresIn: '12h' }),
      refresh_token: this.jwtService.sign(refreshPayload, { expiresIn: '7d' }),
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const decoded = this.jwtService.verify(refreshToken);

      if (decoded.type !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const user = await this.userService.findOne(decoded.sub);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const payload = {
        sub: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      };

      const newRefreshPayload = {
        sub: user.id,
        type: 'refresh',
      };

      return {
        access_token: this.jwtService.sign(payload, { expiresIn: '15m' }),
        refresh_token: this.jwtService.sign(newRefreshPayload, {
          expiresIn: '7d',
        }),
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;
    const user = await this.userService.findByEmail(email);

    if (!user) {
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    await this.userService.update(user.id, {
      password_reset_token: resetToken,
      password_reset_expires: resetExpires,
    });

    await this.emailService.sendPasswordResetEmail(email, resetToken);

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { token, password } = resetPasswordDto;

    const user = await this.userService.findAll({
      password_reset_token: token,
      password_reset_expires: { $gte: new Date() },
    });

    if (!user || user.length === 0) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const foundUser = user[0];
    const hashedPassword = await this.bcryptService.hash(password);

    await this.userService.update(foundUser.id, {
      password: hashedPassword,
      password_reset_token: null,
      password_reset_expires: null,
    });

    return { message: 'Password reset successfully' };
  }
}
