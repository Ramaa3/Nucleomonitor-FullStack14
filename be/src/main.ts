import 'dotenv/config';
import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET wajib diisi dengan secret acak minimal 32 karakter. Salin be/.env.example ke be/.env.');
  }
  const app = await NestFactory.create(AppModule, { bodyParser: true });
  app.enableShutdownHooks();
  app.enableCors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173', methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] });
  app.setGlobalPrefix('api');
  app.use((req: any, res: any, next: () => void) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
    next();
  });
  const buckets = new Map<string, { count: number; resetAt: number }>();
  app.use('/api/auth', (req: any, res: any, next: () => void) => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) { bucket = { count: 0, resetAt: now + 60_000 }; buckets.set(key, bucket); }
    bucket.count++;
    if (bucket.count > 20) { res.status(429).json({ statusCode: 429, message: 'Terlalu banyak percobaan. Coba lagi dalam satu menit.' }); return; }
    next();
  });
  const aiBuckets = new Map<string, { count: number; resetAt: number }>();
  app.use('/api/ai', (req: any, res: any, next: () => void) => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    let bucket = aiBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) { bucket = { count: 0, resetAt: now + 60_000 }; aiBuckets.set(key, bucket); }
    bucket.count++;
    if (bucket.count > 10) { res.status(429).json({ statusCode: 429, message: 'Batas permintaan AI tercapai. Coba lagi dalam satu menit.' }); return; }
    next();
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.listen(Number(process.env.PORT) || 3000);
  console.log('NucleoMonitor API berjalan di port ' + (process.env.PORT || 3000));
}
bootstrap();
