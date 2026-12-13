import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { Request } from 'express';

export interface AuthUser { sub: string; email: string; role: string }
type AuthRequest = Request & { user?: AuthUser };
const secret = () => process.env.JWT_SECRET!;

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const header = request.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    const [encodedHeader, payload, signature, extra] = token.split('.');
    if (!encodedHeader || !payload || !signature || extra) throw new UnauthorizedException('Token autentikasi diperlukan.');
    try {
      const expected = createHmac('sha256', secret()).update(`${encodedHeader}.${payload}`).digest();
      const actual = Buffer.from(signature, 'base64url');
      if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new Error('signature');
      const headerData = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString());
      const user = JSON.parse(Buffer.from(payload, 'base64url').toString()) as AuthUser & { exp: number };
      if (headerData.alg !== 'HS256' || !user.sub || !user.exp || user.exp <= Math.floor(Date.now() / 1000)) throw new Error('claims');
      request.user = { sub: user.sub, email: user.email, role: user.role };
      return true;
    } catch { throw new UnauthorizedException('Token tidak valid atau sudah kedaluwarsa.'); }
  }
}
export { AuthRequest };

