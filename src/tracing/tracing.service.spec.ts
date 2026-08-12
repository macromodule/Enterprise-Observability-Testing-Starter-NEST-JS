import { Test, TestingModule } from '@nestjs/testing';
import { TracingService } from './tracing.service';
import { trace, SpanContext, TraceFlags } from '@opentelemetry/api';

describe('TracingService', () => {
  let service: TracingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TracingService],
    }).compile();

    service = module.get<TracingService>(TracingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('startSpan', () => {
    it('creates and returns a valid span', () => {
      const span = service.startSpan('test-span', { 'test.attr': 'value' });
      expect(span).toBeDefined();
      expect(typeof span.end).toBe('function');
      span.end();
    });
  });

  describe('withSpan', () => {
    it('executes async callback within span context and returns value', async () => {
      const result = await service.withSpan('test.operation', async (span) => {
        expect(span).toBeDefined();
        span.setAttribute('custom.key', 'custom.value');
        return 42;
      });

      expect(result).toBe(42);
    });

    it('records exception and re-throws on error', async () => {
      await expect(
        service.withSpan('test.failure', async () => {
          throw new Error('Boom');
        }),
      ).rejects.toThrow('Boom');
    });
  });

  describe('getCurrentTraceId & getCurrentSpanId', () => {
    it('returns undefined when no active span exists', () => {
      expect(service.getCurrentTraceId()).toBeUndefined();
      expect(service.getCurrentSpanId()).toBeUndefined();
    });

    it('returns valid traceId and spanId when an active span is present', () => {
      const mockSpanContext: SpanContext = {
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        spanId: '00f067aa0ba902b7',
        traceFlags: TraceFlags.SAMPLED,
      };

      const mockSpan = {
        spanContext: () => mockSpanContext,
      } as any;

      jest.spyOn(trace, 'getActiveSpan').mockReturnValue(mockSpan);

      expect(service.getCurrentTraceId()).toBe(
        '4bf92f3577b34da6a3ce929d0e0e4736',
      );
      expect(service.getCurrentSpanId()).toBe('00f067aa0ba902b7');

      jest.restoreAllMocks();
    });
  });
});
