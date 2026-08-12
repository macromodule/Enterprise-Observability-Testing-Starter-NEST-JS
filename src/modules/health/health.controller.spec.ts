import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { DatabaseService } from '../../database/database.service';

describe('HealthController', () => {
  let controller: HealthController;
  let mockDbService: { ping: jest.Mock };

  beforeEach(async () => {
    mockDbService = {
      ping: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: DatabaseService,
          useValue: mockDbService,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('check', () => {
    it('returns status ok when DB is healthy', async () => {
      mockDbService.ping.mockResolvedValue(true);

      const result = await controller.check();

      expect(result.status).toBe('ok');
      expect(result.services.database.status).toBe('up');
      expect(result.uptime).toBeGreaterThanOrEqual(0);
      expect(result.timestamp).toBeDefined();
    });

    it('returns status degraded when DB ping fails', async () => {
      mockDbService.ping.mockResolvedValue(false);

      const result = await controller.check();

      expect(result.status).toBe('degraded');
      expect(result.services.database.status).toBe('down');
    });
  });
});
