// src/lib/logger.ts
import { nanoid } from 'nanoid';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  traceId?: string;
  context?: Record<string, any>;
  error?: string | Error;
}

class Logger {
  private baseContext: Record<string, any> = {};

  setContext(context: Record<string, any>) {
    this.baseContext = { ...this.baseContext, ...context };
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: any) {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      traceId: nanoid(10),
      context: { ...this.baseContext, ...context },
    };

    if (error) {
      entry.error = error instanceof Error ? error.message : String(error);
      if (error instanceof Error && error.stack) {
        entry.context = { ...entry.context, stack: error.stack };
      }
    }

    // In production, we always emit structured JSON logs.
    // In development, we can format them for readability, but for simplicity here we output JSON.
    const output = JSON.stringify(entry);

    switch (level) {
      case 'info':
        console.info(output);
        break;
      case 'warn':
        console.warn(output);
        break;
      case 'error':
        console.error(output);
        break;
      case 'debug':
        if (process.env.NODE_ENV !== 'production') {
          console.debug(output);
        }
        break;
    }
  }

  info(message: string, context?: Record<string, any>) {
    this.log('info', message, context);
  }

  warn(message: string, context?: Record<string, any>) {
    this.log('warn', message, context);
  }

  error(message: string, error?: any, context?: Record<string, any>) {
    this.log('error', message, context, error);
  }

  debug(message: string, context?: Record<string, any>) {
    this.log('debug', message, context);
  }
}

export const logger = new Logger();
