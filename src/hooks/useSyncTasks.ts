import { useCallback } from 'react';
import { database } from '@/database';
import { Task } from '@/database/models/Task';
import { fetchRemoteTasks, ApiError } from '@/api/tasksApi';
import { useAppStore } from '@/store/useAppStore';
import { useNetworkStatus } from './useNetworkStatus';

interface UseSyncTasksReturn {
  syncTasks: () => Promise<void>;
}

const translateTask = (title: string): string => {
  const translations: Record<string, string> = {
    'Do something nice for someone you care about': 'Haz algo lindo por alguien que te importa',
    'Memorize a poem': 'Memoriza un poema',
    'Watch a classic movie': 'Ve una película clásica',
    'Watch a documentary': 'Ve un documental',
    'Invest in cryptocurrency': 'Invierte en criptomonedas',
    'Contribute code or a monetary donation to an open-source software project': 'Contribuye a un proyecto de código abierto',
    'Solve a Rubik\'s cube': 'Resuelve un cubo de Rubik',
    'Bake pastries for yourself and neighbor': 'Hornea pasteles para ti y tus vecinos',
    'Write a thank you letter to an influential person in your life': 'Escribe una carta de agradecimiento',
    'Encourage someone you know to flatten the curve': 'Anima a alguien a cuidar su salud',
    'Plant a tree': 'Planta un árbol',
    'Read a book': 'Lee un libro',
    'Learn to code': 'Aprende a programar',
    'Take a long walk': 'Da un largo paseo',
    'Cook a new recipe': 'Cocina una nueva receta',
    'Call a friend': 'Llama a un amigo',
    'Clean the house': 'Limpia la casa',
    'Exercise for 30 minutes': 'Ejercítate por 30 minutos',
    'Meditate': 'Medita',
    'Write in a journal': 'Escribe en un diario',
    'Go for a run': 'Ve a correr',
    'Buy groceries': 'Compra provisiones',
    'Do laundry': 'Lava la ropa',
    'Pay bills': 'Paga las facturas',
    'Walk the dog': 'Pasea al perro',
    'Water the plants': 'Riega las plantas',
    'Wash the car': 'Lava el coche',
    'Clean the bathroom': 'Limpia el baño',
    'Mow the lawn': 'Corta el césped',
    'Take out the trash': 'Saca la basura',
    'Catch up on world news': 'Ponte al día con las noticias',
    'Hold a video game tournament with some friends': 'Organiza un torneo de videojuegos',
    'Have a jam session with some friends': 'Ten una sesión de música con amigos',
    'Learn about the golden ratio': 'Aprende sobre la proporción áurea',
    'Do a jigsaw puzzle': 'Haz un rompecabezas',
    'Make a bucket list': 'Haz una lista de deseos',
    'Start a blog': 'Crea un blog',
    'Learn to play a new instrument': 'Aprende a tocar un instrumento',
    'Write a short story': 'Escribe un cuento corto',
    'Go for a hike': 'Ve a caminar por la naturaleza',
    'Try a new restaurant': 'Prueba un restaurante nuevo',
    'Take an online course': 'Toma un curso en línea',
    'Redecorate your room': 'Redecora tu habitación',
    'Learn a new language': 'Aprende un nuevo idioma',
    'Volunteer at a local shelter': 'Voluntariado en un refugio local',
    'Learn about meditation': 'Aprende sobre meditación',
    'Try yoga for the first time': 'Prueba yoga por primera vez',
    'Create a budget': 'Crea un presupuesto',
    'Start a savings account': 'Abre una cuenta de ahorros',
    'Make a photo album': 'Crea un álbum de fotos',
    'Try a new sport': 'Prueba un nuevo deporte',
    'Go stargazing': 'Observa las estrellas',
    'Write a poem': 'Escribe un poema',
    'Try painting': 'Intenta pintar',
    'Learn to dance': 'Aprende a bailar',
    'Make homemade candles': 'Haz velas artesanales',
    'Try a new hairstyle': 'Prueba un nuevo peinado',
    'Learn calligraphy': 'Aprende caligrafía',
    'Start a garden': 'Empieza un jardín',
    'Learn to swim': 'Aprende a nadar',
    'Try rock climbing': 'Prueba la escalada',
    'Go camping': 'Ve a acampar',
    'Make a vision board': 'Crea un tablero de visión',
    'Try a new recipe': 'Prueba una nueva receta',
    'Learn origami': 'Aprende origami',
    'Do a digital detox': 'Haz una desintoxicación digital',
    'Take a road trip': 'Haz un viaje por carretera',
    'Visit a museum': 'Visita un museo',
    'Attend a live concert': 'Asiste a un concierto en vivo',
    'Join a book club': 'Únete a un club de lectura',
    'Try a new fitness class': 'Prueba una nueva clase de ejercicio',
    'Have a picnic': 'Ten un picnic',
    'Make a scrapbook': 'Crea un álbum de recortes',
    'Try pottery': 'Prueba la alfarería',
    'Watch the sunrise': 'Mira el amanecer',
    'Write a letter to your future self': 'Escríbele una carta a tu yo futuro',
    'Start a podcast': 'Inicia un podcast',
    'Learn to knit': 'Aprende a tejer',
    'Try surfing': 'Prueba el surf',
  };

  const basicTranslate = (text: string): string => {
    const words: Record<string, string> = {
      'Learn': 'Aprende', 'Watch': 'Mira', 'Read': 'Lee', 'Write': 'Escribe',
      'Make': 'Haz', 'Try': 'Prueba', 'Go': 'Ve', 'Do': 'Realiza',
      'Have': 'Ten', 'Hold': 'Organiza', 'Start': 'Inicia', 'Create': 'Crea',
      'Take': 'Toma', 'Visit': 'Visita', 'Join': 'Únete a', 'Play': 'Juega',
      'Help': 'Ayuda', 'Buy': 'Compra', 'Cook': 'Cocina', 'Clean': 'Limpia',
      'Call': 'Llama', 'Send': 'Envía', 'Find': 'Encuentra', 'Build': 'Construye',
      'Organize': 'Organiza', 'Practice': 'Practica', 'Complete': 'Completa',
      'some friends': 'amigos', 'a new': 'un nuevo', 'the': 'el', 'a ': 'un ',
      'with': 'con', 'and': 'y', 'for': 'para', 'about': 'sobre',
    };
    let result = text;
    for (const [en, es] of Object.entries(words)) {
      result = result.replace(new RegExp(en, 'gi'), es);
    }
    return result;
  };

  return translations[title] ?? basicTranslate(title);
};

export const useSyncTasks = (): UseSyncTasksReturn => {
  const { setSyncStatus, setLastSyncAt } = useAppStore();
  const { isConnected } = useNetworkStatus();

  const syncTasks = useCallback(async (): Promise<void> => {
    if (!isConnected) {
      setSyncStatus('error', 'Sin conexión a internet');
      return;
    }

    setSyncStatus('syncing');

    try {
      const remoteTasks = await fetchRemoteTasks();
      const tasksCollection = database.get<Task>('tasks');

      await database.write(async () => {
        const existingTasks = await tasksCollection.query().fetch();
        const existingMap = new Map(existingTasks.map((t) => [t.remoteId, t]));

        for (const remoteTask of remoteTasks) {
          const existing = existingMap.get(remoteTask.id);
          const translatedTitle = translateTask(remoteTask.todo);

          if (existing) {
            // Respeta el estado completed local — solo sincroniza título
            await existing.update((task: any) => {
              task._setRaw('title', translatedTitle);
              task._setRaw('synced_at', Date.now());
            });
          } else {
            await tasksCollection.create((task: any) => {
              task._setRaw('remote_id', remoteTask.id);
              task._setRaw('title', translatedTitle);
              task._setRaw('completed', remoteTask.completed);
              task._setRaw('user_id', remoteTask.userId);
              task._setRaw('synced_at', Date.now());
              task._setRaw('created_at', Date.now());
              task._setRaw('updated_at', Date.now());
            });
          }
        }
      });

      setLastSyncAt(Date.now());
      setSyncStatus('success');
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Error desconocido al sincronizar';
      setSyncStatus('error', message);
      console.error('[useSyncTasks]', error);
    }
  }, [isConnected, setSyncStatus, setLastSyncAt]);

  return { syncTasks };
};
