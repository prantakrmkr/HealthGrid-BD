import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() body: unknown) {
    const { email, password } = loginSchema.parse(body);
    return this.auth.login(email, password);
  }

  @Public()
  @Post('refresh')
  async refresh(@Body() body: { refresh_token?: string }) {
    if (!body?.refresh_token) throw new Error('auth.invalid_request');
    return this.auth.refresh(body.refresh_token);
  }

  @Get('me')
  me(@Req() req: any) {
    return req.user;
  }
}
