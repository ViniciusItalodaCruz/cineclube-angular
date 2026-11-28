import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('should merge multiple classes', () => {
    expect(cn('flex', 'items-center', 'gap-4')).toBe('flex items-center gap-4');
  });

  it('should handle conditional classes', () => {
    expect(
      cn('flex', {
        hidden: false,
        'items-center': true,
      }),
    ).toBe('flex items-center');
  });

  it('should ignore falsy values', () => {
    expect(cn('flex', false, null, undefined, '')).toBe('flex');
  });

  it('should handle arrays of classes', () => {
    expect(cn(['flex', 'items-center'], ['gap-4'])).toBe('flex items-center gap-4');
  });

  it('should resolve conflicting Tailwind classes', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('should preserve non-conflicting Tailwind classes', () => {
    expect(cn('flex p-2', 'p-4 gap-2')).toBe('flex p-4 gap-2');
  });

  it('should handle responsive classes independently', () => {
    expect(cn('p-2', 'md:p-4', 'md:p-8')).toBe('p-2 md:p-8');
  });

  it('should return an empty string when no classes are provided', () => {
    expect(cn()).toBe('');
  });
});
