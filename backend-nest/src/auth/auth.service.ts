import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { RecoverDTO } from './dto/recover.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import * as crypto from 'crypto';
import { EmailService } from '../mailer/email.service';
@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private emailService : EmailService
  ) { }



  async login(dto: LoginDto) {
    // 1️⃣ znajdź usera
    const user = await this.usersService.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 2️⃣ sprawdź hasło
    const passwordValid = await bcrypt.compare(
    dto.password,
    user.password,
    );

    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 3️⃣ payload do JWT
    const payload = {
      sub: user.id,
      email: user.email,
    };

    // 4️⃣ token
    const accessToken = await this.jwtService.signAsync(payload);

    // 5️⃣ response
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        tokens: user.tokens,
        avatar: user.avatar,
      },
    }
  }

  async register(dto: CreateUserDto) {
    // 1️⃣ sprawdzamy email
    const existingUser = await this.usersService.findByEmail(dto.email);

    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    // 2️⃣ tworzymy usera
    return this.usersService.create(dto);
  }
  async recover(dto: RecoverDTO) {
    const existingUser = await this.usersService.findByEmail(dto.email);
    // Zawsze zwracamy ten sam komunikat — nie ujawniamy czy e-mail istnieje
    if (existingUser) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 godzina
      await this.usersService.setResetToken(existingUser.email, resetToken, expiry);
      try {
        await this.emailService.sendPasswordRecoveryEmail(existingUser, resetToken);
      } catch {
        // Cicha obsługa błędu wysyłki — token jest ustawiony, użytkownik może spróbować ponownie
      }
    }
    return { message: 'Jeśli podany adres e-mail istnieje w systemie, otrzymasz wiadomość z linkiem do resetowania hasła.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.usersService.findByResetToken(dto.token);
    if (!user) {
      throw new BadRequestException('Token jest nieprawidłowy lub wygasł.');
    }
    await this.usersService.resetPassword(user.id, dto.newPassword);
    return { message: 'Hasło zostało zmienione. Możesz się teraz zalogować.' };
  }
}
