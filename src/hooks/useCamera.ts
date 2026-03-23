import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { NativeModules } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { database } from '@/database';
import { TaskAttachment } from '@/database/models/TaskAttachment';
import { Q } from '@nozbe/watermelondb';

export interface CapturedPhoto {
  uri: string;
  fileName?: string;
  width?: number;
  height?: number;
  size?: number;
}

interface UseCameraReturn {
  isCapturing: boolean;
  capturePhoto: (taskId: string) => Promise<void>;
  getAttachment: (taskId: string) => Promise<TaskAttachment | null>;
}

const { CameraModule } = NativeModules as {
  CameraModule: {
    openCamera: () => Promise<CapturedPhoto>;
  };
};

export const useCamera = (): UseCameraReturn => {
  const [isCapturing, setIsCapturing] = useState(false);

  const capturePhoto = useCallback(async (taskId: string): Promise<void> => {
    if (!CameraModule) {
      Alert.alert(
        'Módulo no disponible',
        'La cámara nativa no está disponible en este entorno.',
      );
      return;
    }

    setIsCapturing(true);

    try {
      const photo = await CameraModule.openCamera();

      // Guardar en directorio persistente de la app (sandbox)
      const fileName = `task_${taskId}_${Date.now()}.jpg`;
      const destDir = `${FileSystem.documentDirectory ?? ''}attachments/`;
      const destUri = `${destDir}${fileName}`;

      await FileSystem.makeDirectoryAsync(destDir, { intermediates: true });
      await FileSystem.copyAsync({ from: photo.uri, to: destUri });

      // Persistir referencia en WatermelonDB
      const attachmentsCollection = database.get<TaskAttachment>('task_attachments');

      await database.write(async () => {
        // Si ya existe un adjunto para esta tarea, lo reemplaza
        const existing = await attachmentsCollection
          .query(Q.where('task_id', taskId))
          .fetch();

        if (existing.length > 0) {
          await existing[0].updateUri(destUri);
        } else {
          await attachmentsCollection.create((attachment) => {
            (attachment as TaskAttachment).taskId = taskId;
            (attachment as TaskAttachment).uri = destUri;
            (attachment as TaskAttachment).fileName = fileName;
            (attachment as TaskAttachment).width = photo.width ?? null;
            (attachment as TaskAttachment).height = photo.height ?? null;
            (attachment as TaskAttachment).size = photo.size ?? null;
          });
        }
      });
    } catch (error) {
      // El usuario canceló la cámara — no es un error real
      const message = (error as Error).message ?? '';
      if (!message.includes('cancelled') && !message.includes('canceled')) {
        Alert.alert('Error', 'No se pudo guardar la foto. Intenta de nuevo.');
        console.error('[useCamera]', error);
      }
    } finally {
      setIsCapturing(false);
    }
  }, []);

  const getAttachment = useCallback(
    async (taskId: string): Promise<TaskAttachment | null> => {
      const results = await database
        .get<TaskAttachment>('task_attachments')
        .query(Q.where('task_id', taskId))
        .fetch();
      return results[0] ?? null;
    },
    [],
  );

  return { isCapturing, capturePhoto, getAttachment };
};
