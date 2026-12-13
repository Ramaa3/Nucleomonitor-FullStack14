import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { createHmac, pbkdf2, randomBytes, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { LoginDto, RegisterDto } from './auth.dto';
const derive = promisify(pbkdf2);
const jwtSecret = () => process.env.JWT_SECRET!;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) throw new ConflictException('Email sudah terdaftar.');
    const salt = randomBytes(16).toString('hex');
    const hash = (await derive(dto.password, salt, 310000, 32, 'sha256')).toString('hex');
    const user = await this.prisma.user.create({ data: { name: dto.name.trim(), email, passwordHash: `pbkdf2$${salt}$${hash}` } });
    return this.issue(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } });
    if (!user) throw new UnauthorizedException('Email atau password salah.');
    const [scheme, salt, saved] = user.passwordHash.split('$');
    const candidate = await derive(dto.password, salt || '', 310000, 32, 'sha256');
    const expected = Buffer.from(saved || '', 'hex');
    if (scheme !== 'pbkdf2' || expected.length !== candidate.length || !timingSafeEqual(candidate, expected)) throw new UnauthorizedException('Email atau password salah.');
    return this.issue(user);
  }

  async profile(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true, createdAt: true } });
    if (!user) throw new UnauthorizedException('Akun tidak ditemukan.');
    return user;
  }

  private issue(user: { id: string; name: string; email: string; role: string }) {
    const now = Math.floor(Date.now() / 1000);
    const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const head = encode({ alg: 'HS256', typ: 'JWT' });
    const body = encode({ sub: user.id, email: user.email, role: user.role, iat: now, exp: now + 3600 });
    const signature = createHmac('sha256', jwtSecret()).update(`${head}.${body}`).digest('base64url');
    return { accessToken: `${head}.${body}.${signature}`, tokenType: 'Bearer', expiresIn: 3600, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
  }
}

