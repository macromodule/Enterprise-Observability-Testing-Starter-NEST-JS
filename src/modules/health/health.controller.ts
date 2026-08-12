import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DatabaseService } from '../../database/database.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly dbService: DatabaseService) {}

  @Get()
  @ApiOperation({ summary: 'Check infrastructure health (PostgreSQL)' })
  async check() {
    const dbOk = await this.dbService.ping();

    const status = dbOk ? 'ok' : 'degraded';

    return {
      status,
      timestamp: new Date().toISOString(),
      services: {
        database: { status: dbOk ? 'up' : 'down' },
      },
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
    };
  }
}
