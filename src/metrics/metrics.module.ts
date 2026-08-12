import { Global, Module } from '@nestjs/common';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';
import { METRIC_PROVIDERS } from './metrics.providers';
import { MetricsService } from './metrics.service';

@Global()
@Module({
  imports: [
    PrometheusModule.register({
      defaultLabels: {
        app: 'enterprise-observability',
      },
      defaultMetrics: {
        enabled: true,
        config: {
          prefix: 'nestjs_',
        },
      },
    }),
  ],
  providers: [...METRIC_PROVIDERS, MetricsService],
  exports: [...METRIC_PROVIDERS, MetricsService],
})
export class MetricsModule {}
