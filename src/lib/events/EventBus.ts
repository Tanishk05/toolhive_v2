import { EventEmitter } from 'events';
import { StructuredLogger } from '../observability/logger';

export type EventType =
  | 'import.started'
  | 'import.completed'
  | 'import.failed'
  | 'import.cancelled'
  | 'tool.created'
  | 'tool.updated'
  | 'tool.archived'
  | 'tool.deleted'
  | 'validation.failed'
  | 'duplicate.detected'
  | 'image.processed'
  | 'seo.generated'
  | 'search.updated'
  | 'node.updated'
  | 'relationship.created'
  | 'relationship.deleted'
  | 'relationship.updated'
  | 'relationship.strengthened'
  | 'relationship.weakened'
  | 'entity.resolved'
  | 'entity.merged'
  | 'trend.propagated'
  | 'graph.health.changed'
  | 'similarity.updated'
  | 'insight.generated'
  | 'index.created'
  | 'index.updated'
  | 'index.deleted'
  | 'query.executed'
  | 'autocomplete.generated'
  | 'ranking.updated'
  | 'facet.updated'
  | 'review.published'
  | 'review.upvoted'
  | 'discussion.created'
  | 'discussion.answered'
  | 'collection.published'
  | 'badge.awarded'
  | 'search.executed'
  | 'tool.viewed'
  | 'recommendation.clicked'
  | 'copilot.query_executed';

/**
 * Centralized Event Bus for asynchronous pub/sub architecture.
 */
class ToolHiveEventBus extends EventEmitter {
  private logger = new StructuredLogger('EventBus');

  constructor() {
    super();
    this.setMaxListeners(50); // Increase limit for complex ETL pipelines
  }

  publish(event: EventType, payload: any) {
    this.logger.debug(`Event emitted: ${event}`, { payloadType: typeof payload });
    this.emit(event, payload);
  }

  subscribe(event: EventType, handler: (payload: any) => void) {
    this.on(event, async (payload) => {
      try {
        await handler(payload);
      } catch (err: any) {
        this.logger.error(`Error in event handler for ${event}`, err);
      }
    });
  }
}

// Export as singleton
export const EventBus = new ToolHiveEventBus();
