import { Model } from '@nozbe/watermelondb';

export class Task extends Model {
  static table = 'tasks';
  static associations = {
    task_attachments: { type: 'has_many' as const, foreignKey: 'task_id' },
  };

  get remoteId(): number { return this._getRaw('remote_id') as number; }
  get title(): string { return this._getRaw('title') as string; }
  get completed(): boolean { return this._getRaw('completed') as boolean; }
  get userId(): number { return this._getRaw('user_id') as number; }
  get syncedAt(): number { return this._getRaw('synced_at') as number; }
  get createdAt(): number { return this._getRaw('created_at') as number; }
  get updatedAt(): number { return this._getRaw('updated_at') as number; }

  async toggleCompleted(): Promise<void> {
    await this.collection.database.write(async () => {
      await this.update((task: any) => {
        task._setRaw('completed', !this._getRaw('completed'));
      });
    });
  }
}