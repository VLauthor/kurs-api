import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { SignInDTO, SignUpDTO } from './auth.dto';
import { AuthService } from './auth.service';
import { Request, Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signIn')
  async signIn(
    @Body() signInDto: SignInDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.authService.signIn(signInDto, response);
  }

  @Post('signUp')
  async signUp(
    @Body() signUpDto: SignUpDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.authService.signUp(signUpDto, response);
  }

  @Get()
  checkAuth(@Req() request: Request, @Res() response: Response) {
    return this.authService.checkAuth(request, response);
  }

  @Get('checkAdmin')
  checkAdmin(@Req() request: Request, @Res() response: Response) {
    return this.authService.checkAdmin(request, response);
  }
}
