import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { mySchema } from './schema';
import { Task } from './models/Task';
import { TaskAttachment } from './models/TaskAttachment';

const adapter = new SQLiteAdapter({
  schema: mySchema,
  migrations: undefined,
  jsi: true,
  onSetUpError: (error) => {
    console.error('[WatermelonDB] Setup error:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Task, TaskAttachment],
});
