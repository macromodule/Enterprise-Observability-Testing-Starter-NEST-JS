import { Injectable } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Gauge, Histogram } from 'prom-client';

@Injectable()
export class MetricsService {
  constructor(
    @InjectMetric('http_requests_total')
    private readonly requestsCounter: Counter,
    @InjectMetric('http_request_duration_seconds')
    private readonly requestDuration: Histogram,
    @InjectMetric('http_errors_total') private readonly errorsCounter: Counter,
    @InjectMetric('db_query_duration_seconds')
    private readonly dbDuration: Histogram,
    @InjectMetric('active_users_total')
    private readonly activeUsersGauge: Gauge,
  ) {}

  /** Record a completed HTTP request */
  recordHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    durationMs: number,
  ) {
    const labels = { method, route, status_code: String(statusCode) };
    this.requestsCounter.inc(labels);
    this.requestDuration.observe(labels, durationMs / 1000);

    if (statusCode >= 400) {
      this.errorsCounter.inc(labels);
    }
  }

  /** Start a DB query timer and return a function to end it */
  startDbTimer(operation: string, table: string) {
    return this.dbDuration.startTimer({ operation, table });
  }

  /** End a DB query timer with a success/failure status label */
  endDbTimer(
    end: ReturnType<Histogram['startTimer']>,
    status: 'success' | 'error',
  ) {
    end({ status });
  }

  /** Set the absolute value of the active users gauge */
  setActiveUsers(count: number) {
    this.activeUsersGauge.set(count);
  }

  /** Increment the active users gauge by 1 */
  incrementActiveUsers() {
    this.activeUsersGauge.inc();
  }
}
