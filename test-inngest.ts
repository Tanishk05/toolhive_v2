import { Inngest } from 'inngest';
const inngest = new Inngest({ id: 'test' });
inngest.createFunction(
  { id: 'my-job', name: 'My Job', triggers: [{ cron: '0 * * * *' }] },
  async () => {}
);
