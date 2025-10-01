import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { ManagerModule } from '../manager/manager.module';
import { BcryptModule } from 'src/infraestructure/bcrypt/bcrypt.module';
import { EmailModule } from 'src/infraestructure/notification/email/email.module';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    ManagerModule,
    BcryptModule,
    EmailModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
