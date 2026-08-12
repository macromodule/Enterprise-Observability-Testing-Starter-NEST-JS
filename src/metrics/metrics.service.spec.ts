import { Test, TestingModule } from '@nestjs/testing';
import { MetricsService } from './metrics.service';
import { getToken } from '@willsoto/nestjs-prometheus';

describe('MetricsService', () => {
  let service: MetricsService;
  let mockRequestsCounter: { inc: jest.Mock };
  let mockRequestDuration: { observe: jest.Mock };
  let mockErrorsCounter: { inc: jest.Mock };
  let mockDbDuration: { startTimer: jest.Mock };
  let mockActiveUsersGauge: { set: jest.Mock; inc: jest.Mock };

  beforeEach(async () => {
    mockRequestsCounter = { inc: jest.fn() };
    mockRequestDuration = { observe: jest.fn() };
    mockErrorsCounter = { inc: jest.fn() };
    mockDbDuration = { startTimer: jest.fn().mockReturnValue(jest.fn()) };
    mockActiveUsersGauge = { set: jest.fn(), inc: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MetricsService,
        {
          provide: getToken('http_requests_total'),
          useValue: mockRequestsCounter,
        },
        {
          provide: getToken('http_request_duration_seconds'),
          useValue: mockRequestDuration,
        },
        {
          provide: getToken('http_errors_total'),
          useValue: mockErrorsCounter,
        },
        {
          provide: getToken('db_query_duration_seconds'),
          useValue: mockDbDuration,
        },
        {
          provide: getToken('active_users_total'),
          useValue: mockActiveUsersGauge,
        },
      ],
    }).compile();

    service = module.get<MetricsService>(MetricsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('recordHttpRequest', () => {
    it('records 200 OK request count and duration', () => {
      service.recordHttpRequest('GET', '/api/v1/users', 200, 150);

      expect(mockRequestsCounter.inc).toHaveBeenCalledWith({
        method: 'GET',
        route: '/api/v1/users',
        status_code: '200',
      });
      expect(mockRequestDuration.observe).toHaveBeenCalledWith(
        { method: 'GET', route: '/api/v1/users', status_code: '200' },
        0.15,
      );
      expect(mockErrorsCounter.inc).not.toHaveBeenCalled();
    });

    it('increments http_errors_total when status is 4xx or 5xx', () => {
      service.recordHttpRequest('POST', '/api/v1/users', 400, 45);

      expect(mockErrorsCounter.inc).toHaveBeenCalledWith({
        method: 'POST',
        route: '/api/v1/users',
        status_code: '400',
      });
    });
  });

  describe('dbTimer', () => {
    it('starts and ends DB timer with operation labels', () => {
      const mockEndFn = jest.fn();
      mockDbDuration.startTimer.mockReturnValue(mockEndFn);

      const timer = service.startDbTimer('select', 'users');
      expect(mockDbDuration.startTimer).toHaveBeenCalledWith({
        operation: 'select',
        table: 'users',
      });

      service.endDbTimer(timer, 'success');
      expect(mockEndFn).toHaveBeenCalledWith({ status: 'success' });
    });
  });

  describe('activeUsers', () => {
    it('sets active users count', () => {
      service.setActiveUsers(42);
      expect(mockActiveUsersGauge.set).toHaveBeenCalledWith(42);
    });

    it('increments active users count', () => {
      service.incrementActiveUsers();
      expect(mockActiveUsersGauge.inc).toHaveBeenCalled();
    });
  });
});
