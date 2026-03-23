import * as FileSystem from 'expo-file-system';

/**
 * Garantiza que el directorio de adjuntos exista.
 */
export const ensureAttachmentsDir = async (): Promise<string> => {
  const dir = `${FileSystem.documentDirectory ?? ''}attachments/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  return dir;
};

/**
 * Verifica si un archivo existe en el sistema local.
 */
export const fileExists = async (uri: string): Promise<boolean> => {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    return info.exists;
  } catch {
    return false;
  }
};

/**
 * Formatea bytes a string legible (KB, MB).
 */
export const formatFileSize = (bytes: number | null): string => {
  if (!bytes) return 'Tamaño desconocido';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
