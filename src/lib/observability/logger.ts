/**
 * Enterprise Structured Logger.
 * Outputs JSON format optimized for Datadog, Grafana, OpenTelemetry, etc.
 */
export class StructuredLogger {
  constructor(
    private context: string,
    private jobId?: string
  ) {}

  private formatMessage(level: string, message: string, meta?: any) {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      context: this.context,
      jobId: this.jobId,
      message,
      ...meta,
    });
  }

  info(message: string, meta?: any) {
    console.log(this.formatMessage('INFO', message, meta));
  }

  warn(message: string, meta?: any) {
    console.warn(this.formatMessage('WARN', message, meta));
  }

  error(message: string, error?: any, meta?: any) {
    console.error(
      this.formatMessage('ERROR', message, {
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined,
        ...meta,
      })
    );
  }

  debug(message: string, meta?: any) {
    if (process.env.DEBUG === 'true') {
      console.debug(this.formatMessage('DEBUG', message, meta));
    }
  }
}

export const logger = new StructuredLogger('App');
