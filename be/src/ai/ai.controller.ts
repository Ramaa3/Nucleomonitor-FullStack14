import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { CreateReportDraftDto } from './ai.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('report-draft')
  createReportDraft(@Body() dto: CreateReportDraftDto) {
    return this.aiService.createReportDraft(dto.description);
  }
}
