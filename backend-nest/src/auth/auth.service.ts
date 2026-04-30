import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { JwtService } from '@nestjs/jwt';
import { register } from 'module';
import { async } from 'rxjs';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { RecoverDTO } from './dto/recover.dto';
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
  async recover(dto: RecoverDTO){
    const existingUser = await this.usersService.findByEmail(dto.email);
    if(existingUser){
      const resetToken = crypto.randomBytes(8).toString('hex');
      if(await this.usersService.updatePasswordByEmail(existingUser.email,resetToken)){
          this.emailService.sendPasswordRecoveryEmail(existingUser,resetToken);
          return {message:'Password recovered. Check your e-mail'}
      }
    }
    else{
      throw new BadRequestException('Email invalid');
    }
  }
}
