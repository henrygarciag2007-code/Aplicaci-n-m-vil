import { useCallback, useState } from 'react';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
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
  attachment: TaskAttachment | null;
  setAttachment: React.Dispatch<React.SetStateAction<TaskAttachment | null>>;
  capturePhoto: (taskId: string) => Promise<void>;
  getAttachment: (taskId: string) => Promise<TaskAttachment | null>;
}

const { CameraModule } = NativeModules as {
  CameraModule: { openCamera: () => Promise<CapturedPhoto> };
};

const requestCameraPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return true;
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.CAMERA,
    {
      title: 'Permiso de cámara',
      message: 'Esta app necesita acceso a tu cámara para adjuntar fotos a las tareas.',
      buttonNeutral: 'Preguntar después',
      buttonNegative: 'Cancelar',
      buttonPositive: 'Permitir',
    }
  );
  return granted === PermissionsAndroid.RESULTS.GRANTED;
};

export const useCamera = (): UseCameraReturn => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [attachment, setAttachment] = useState<TaskAttachment | null>(null);

  const getAttachment = useCallback(
    async (taskId: string): Promise<TaskAttachment | null> => {
      try {
        const results = await database
          .get<TaskAttachment>('task_attachments')
          .query(Q.where('task_id', taskId))
          .fetch();
        const att = results[0] ?? null;
        setAttachment(att);
        return att;
      } catch (e) {
        console.error('[useCamera] getAttachment error:', e);
        return null;
      }
    },
    [],
  );

  const capturePhoto = useCallback(async (taskId: string): Promise<void> => {
    if (!CameraModule) {
      Alert.alert('Módulo no disponible', 'La cámara nativa no está disponible en este entorno.');
      return;
    }

    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permiso denegado', 'Habilita los permisos de cámara en Configuración.');
      return;
    }

    setIsCapturing(true);
    try {
      const result = await CameraModule.openCamera();
      console.log('[useCamera] resultado:', JSON.stringify(result));
      console.log('[useCamera] guardando para task:', taskId);

      if (!result || !result.uri) {
        console.log('[useCamera] resultado vacío, usuario canceló');
        return;
      }

      const fileName = result.fileName ?? `task_${taskId}_${Date.now()}.jpg`;
      const destDir = `${FileSystem.documentDirectory ?? ''}attachments/`;
      const destUri = `${destDir}${fileName}`;

      await FileSystem.makeDirectoryAsync(destDir, { intermediates: true });
      await FileSystem.copyAsync({ from: result.uri, to: destUri });
      console.log('[useCamera] archivo copiado a:', destUri);

      const attachmentsCollection = database.get<TaskAttachment>('task_attachments');

      await database.write(async () => {
        const existing = await attachmentsCollection
          .query(Q.where('task_id', taskId))
          .fetch();

        if (existing.length > 0) {
          await existing[0].update((att: any) => {
            att._setRaw('uri', destUri);
            att._setRaw('updated_at', Date.now());
          });
          console.log('[useCamera] attachment actualizado');
        } else {
          await attachmentsCollection.create((att: any) => {
            att._setRaw('task_id', taskId);
            att._setRaw('uri', destUri);
            att._setRaw('file_name', fileName);
            att._setRaw('width', result.width ?? 0);
            att._setRaw('height', result.height ?? 0);
            att._setRaw('size', result.size ?? 0);
            att._setRaw('created_at', Date.now());
            att._setRaw('updated_at', Date.now());
          });
          console.log('[useCamera] attachment creado');
        }
      });

      await getAttachment(taskId);
      console.log('[useCamera] estado actualizado');

    } catch (error) {
      const message = (error as Error).message ?? '';
      console.error('[useCamera] error completo:', message);
      if (!message.includes('cancelled') && !message.includes('canceled')) {
        Alert.alert('Error', 'No se pudo guardar la foto. Intenta de nuevo.');
      }
    } finally {
      setIsCapturing(false);
    }
  }, [getAttachment]);

  return { isCapturing, attachment, setAttachment, capturePhoto, getAttachment };
};