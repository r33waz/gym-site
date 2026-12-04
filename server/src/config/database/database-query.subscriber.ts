import { EntitySubscriberInterface, EventSubscriber } from 'typeorm';

@EventSubscriber()
export class DatabaseQuerySubscriber implements EntitySubscriberInterface {
  beforeQuery(event: { query: string }) {
    console.log('\n========== DATABASE QUERY ==========');
    console.log('Query:', event.query);
    console.log('====================================\n');
  }
}
