import {
  BadRequestException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { JWTPayload, SignInDTO, SignUpDTO } from './auth.dto';
import { Request, Response } from 'express';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  public signIn = async (dto: SignInDTO, response: Response) => {
    const { login, password } = dto;
    if (!login) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    const user = await this.prisma.users.findUnique({ where: { login } });

    if (!user) {
      const error = new UnauthorizedException();
      return response.status(error.getStatus()).json(error.getResponse());
    } else if (user.password === password) {
      const JWTPayload: JWTPayload = {
        uid: user.id,
        login: user.login,
        admin: user.admin,
      };
      this.setTokenCookie(response, this.generateToken(JWTPayload));
    } else {
      const error = new UnauthorizedException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    return response.status(HttpStatus.OK).send('seccses');
  };

  public signUp = async (dto: SignUpDTO, response: Response) => {
    const { login, password, firstName, lastName } = dto;
    if (!login || !password || !firstName || !lastName) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    } else {
      const user = await this.prisma.users.count({ where: { login } });
      if (user !== 0) {
        const error = new BadRequestException('Данный логин уже занят');
        return response.status(error.getStatus()).json(error.getResponse());
      } else {
        const createUser = await this.prisma.users.create({
          data: { ...dto, admin: false },
          select: { id: true, admin: true },
        });
        const JWTPayload: JWTPayload = {
          uid: createUser.id,
          login: login,
          admin: createUser.admin,
        };
        this.setTokenCookie(response, this.generateToken(JWTPayload));
      }
      return response.send('seccses');
    }
  };

  public checkAuth = (request: Request, response: Response) => {
    const user_id = this.getUserIdByToken(request);
    if (user_id == null) {
      return response.status(HttpStatus.UNAUTHORIZED).send(false);
    }
    return response.status(HttpStatus.OK).send(true);
  };

  public checkAdmin = async (request: Request, response: Response) => {
    const token = this.getTokenFromCookie(request);
    if (token) {
      try {
        const payload = this.jwtService.decode<JWTPayload>(token);
        const user = await this.prisma.users.findUnique({
          where: { id: payload.uid },
        });
        return response.status(HttpStatus.OK).send(user!.admin);
      } catch {
        return response.status(HttpStatus.UNAUTHORIZED).send(false);
      }
    }
    return response.status(HttpStatus.UNAUTHORIZED).send(false);
  };

  private generateToken = (payload: JWTPayload): string => {
    return this.jwtService.sign(payload);
  };

  private setTokenCookie = (
    res: Response,
    token: string,
    options?: {
      maxAge?: number;
      httpOnly?: boolean;
      secure?: boolean;
      sameSite?: 'strict' | 'lax' | 'none';
      domain?: string;
      path?: string;
    },
  ) => {
    const defaultOptions = {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      path: '/',
      ...options,
    };

    res.cookie('access_token', token, defaultOptions);
  };

  private clearTokenCookie = (res: Response) => {
    res.clearCookie('access_token', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
  };

  public getUserIdByToken = (req: Request) => {
    const token = this.getTokenFromCookie(req);

    if (token) {
      try {
        const payload = this.jwtService.decode<JWTPayload>(token);
        return payload.uid;
      } catch {
        return null;
      }
    }
    return null;
  };

  private getTokenFromCookie = (req: Request): string | null => {
    return (req.cookies?.access_token as string) || null;
  };
}
