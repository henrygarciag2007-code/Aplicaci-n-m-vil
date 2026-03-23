import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, children, writer } from '@nozbe/watermelondb/decorators';

export class Task extends Model {
  static table = 'tasks';
  static associations = {
    task_attachments: { type: 'has_many', foreignKey: 'task_id' },
  };

  get remoteId(): number { return this._getRaw('remote_id') as number; }
  get title(): string { return this._getRaw('title') as string; }
  get completed(): boolean { return this._getRaw('completed') as boolean; }
  get userId(): number { return this._getRaw('user_id') as number; }
  get syncedAt(): number { return this._getRaw('synced_at') as number; }

  async toggleCompleted(): Promise<void> {
    await this.update((task: any) => {
      task._setRaw('completed', !this.completed);
    });
  }
}