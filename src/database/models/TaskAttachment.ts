import { Model } from '@nozbe/watermelondb';

export class TaskAttachment extends Model {
  static table = 'task_attachments';
  static associations = {
    tasks: { type: 'belongs_to', key: 'task_id' },
  };

  get taskId(): string { return this._getRaw('task_id') as string; }
  get uri(): string { return this._getRaw('uri') as string; }
  get fileName(): string | null { return this._getRaw('file_name') as string | null; }
  get width(): number | null { return this._getRaw('width') as number | null; }
  get height(): number | null { return this._getRaw('height') as number | null; }
  get size(): number | null { return this._getRaw('size') as number | null; }

  async updateUri(newUri: string): Promise<void> {
    await this.update((attachment: any) => {
      attachment._setRaw('uri', newUri);
    });
  }
}