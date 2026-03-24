import { useEffect, useState } from 'react';
import { database } from '@/database';
import { Task } from '@/database/models/Task';
import { Q } from '@nozbe/watermelondb';
import { FilterType } from '@/store/useAppStore';

interface UseTasksReturn {
  tasks: Task[];
  isLoading: boolean;
  totalCount: number;
  completedCount: number;
  pendingCount: number;
}

export const useTasks = (filter: FilterType): UseTasksReturn => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Observa todas las tareas para contadores
  useEffect(() => {
    const allSub = database
      .get<Task>('tasks')
      .query(Q.sortBy('updated_at', Q.desc))
      .observeWithColumns(['completed'])
      .subscribe((result) => setAllTasks(result));
    return () => allSub.unsubscribe();
  }, []);

  // Observa tareas filtradas para la lista
  useEffect(() => {
    const collection = database.get<Task>('tasks');
    let query;
    if (filter === 'all') {
      query = collection.query(Q.sortBy('updated_at', Q.desc));
    } else {
      const filterValue = filter === 'completed';
      query = collection.query(
        Q.where('completed', filterValue),
        Q.sortBy('updated_at', Q.desc)
      );
    }

    const sub = query.observeWithColumns(['completed']).subscribe((result) => {
      setTasks(result);
      setIsLoading(false);
    });

    return () => sub.unsubscribe();
  }, [filter]);

  const completedCount = allTasks.filter((t) => t.completed).length;
  const pendingCount = allTasks.filter((t) => !t.completed).length;

  return {
    tasks,
    isLoading,
    totalCount: allTasks.length,
    completedCount,
    pendingCount,
  };
};
