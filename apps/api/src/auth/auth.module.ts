import { Body, Controller, Get, Global, HttpCode, Module, Post, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { IsEmail, IsString, MaxLength } from 'class-validator';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Response } from 'express';
import { config } from '../config';
import { AuthGuard, SESSION_COOKIE } from './auth.guard';

const SESSION_HOURS = 12;

class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MaxLength(200)
  password: string;
}

/** Compara em tempo constante: o hash iguala os tamanhos antes do timingSafeEqual. */
function safeEqual(a: string, b: string): boolean {
  const hash = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: config.cookieSecure,
  path: '/',
};

@Controller('auth')
class AuthController {
  constructor(private readonly jwt: JwtService) {}

  @Post('login')
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const emailOk = safeEqual(dto.email.toLowerCase(), config.adminEmail);
    const passwordOk = safeEqual(dto.password, config.adminPassword);
    if (!emailOk || !passwordOk) throw new UnauthorizedException('E-mail ou senha incorretos.');

    const token = await this.jwt.signAsync({ sub: 'admin' });
    res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_HOURS * 3_600_000 });
    return { ok: true };
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(SESSION_COOKIE, cookieOptions);
    return { ok: true };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me() {
    return { email: config.adminEmail };
  }
}

@Global()
@Module({
  imports: [JwtModule.register({ secret: config.jwtSecret, signOptions: { expiresIn: `${SESSION_HOURS}h` } })],
  controllers: [AuthController],
  providers: [AuthGuard],
  exports: [AuthGuard, JwtModule],
})
export class AuthModule {}
