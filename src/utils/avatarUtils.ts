/**
 * Paleta de colores para avatares.
 * Idéntica en TypeScript, Kotlin y Swift.
 */
const COLOR_PALETTE = [
  '#7C6AF7', '#FF4D6D', '#00D4AA', '#FFB830',
  '#4CC9F0', '#F77C6A', '#6AF7C2', '#F76ADB',
  '#A8F76A', '#6A8CF7',
] as const;

/**
 * Genera un color determinístico basado en el nombre.
 * Algoritmo djb2 — mismo resultado en las 3 plataformas.
 */
export const generateColorFromName = (name: string): string => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  }
  return COLOR_PALETTE[Math.abs(hash) % COLOR_PALETTE.length];
};

/**
 * Extrae máximo 2 iniciales de un nombre completo.
 */
export const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/**
 * Mapeo de userId a nombre. En producción vendría de un endpoint /users.
 */
export const getUserNameFromId = (userId: number): string => {
  const NAMES: Record<number, string> = {
    1: 'Santiago Lopez',
    2: 'Ana Garcia',
    3: 'Carlos Ruiz',
    4: 'Maria Torres',
    5: 'Juan Mendez',
    6: 'Laura Perez',
    7: 'Diego Herrera',
    8: 'Sofia Castro',
    9: 'Andres Mora',
    10: 'Valentina Rios',
  };
  return NAMES[userId] ?? `User ${userId}`;
};
