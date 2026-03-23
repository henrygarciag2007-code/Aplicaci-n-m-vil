import { formatFileSize } from '@/utils/fileUtils';

describe('formatFileSize', () => {
  it('retorna texto para null', () => {
    expect(formatFileSize(null)).toBe('Tamaño desconocido');
  });
  it('formatea bytes', () => {
    expect(formatFileSize(500)).toBe('500 B');
  });
  it('formatea kilobytes', () => {
    expect(formatFileSize(2048)).toBe('2.0 KB');
  });
  it('formatea megabytes', () => {
    expect(formatFileSize(1_048_576)).toBe('1.0 MB');
  });
});
