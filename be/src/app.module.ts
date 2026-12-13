import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ReportsController } from './reports/reports.controller';
import { ReportsService } from './reports/reports.service';
import { CatalogController } from './catalog/catalog.controller';
import { CatalogService } from './catalog/catalog.service';
import { AuthModule } from './auth/auth.module';
import { AiController } from './ai/ai.controller';
import { AiService } from './ai/ai.service';
@Module({ imports: [PrismaModule, AuthModule], controllers: [ReportsController, CatalogController, AiController], providers: [ReportsService, CatalogService, AiService] })
export class AppModule {}
