import { generateColorFromName, getInitials, getUserNameFromId } from '@/utils/avatarUtils';

describe('generateColorFromName', () => {
  it('retorna un color hex válido', () => {
    expect(generateColorFromName('Santiago Lopez')).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });
  it('es determinístico — mismo input, mismo output', () => {
    const name = 'Ana Garcia';
    expect(generateColorFromName(name)).toBe(generateColorFromName(name));
  });
  it('maneja string vacío sin crash', () => {
    expect(() => generateColorFromName('')).not.toThrow();
  });
});

describe('getInitials', () => {
  it('extrae dos iniciales de nombre completo', () => {
    expect(getInitials('Santiago Lopez')).toBe('SL');
  });
  it('extrae una inicial para nombre simple', () => {
    expect(getInitials('Ana')).toBe('A');
  });
  it('usa primera y última palabra', () => {
    expect(getInitials('Juan Carlos Ruiz')).toBe('JR');
  });
  it('maneja espacios extra', () => {
    expect(getInitials('  Maria  Torres  ')).toBe('MT');
  });
  it('retorna ? para string vacío', () => {
    expect(getInitials('')).toBe('?');
  });
});

describe('getUserNameFromId', () => {
  it('retorna nombre para userId conocido', () => {
    expect(getUserNameFromId(1)).toBe('Santiago Lopez');
  });
  it('retorna fallback para userId desconocido', () => {
    expect(getUserNameFromId(999)).toBe('User 999');
  });
});
