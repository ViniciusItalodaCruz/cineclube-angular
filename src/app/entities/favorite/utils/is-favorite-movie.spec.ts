import { describe, expect, it } from 'vitest';

import { isFavoriteMovie } from './is-favorite-movie';

describe('isFavoriteMovie', () => {
  const validMovie = {
    id: 550,
    title: 'Clube da Luta',
    posterUrl: 'https://image.tmdb.org/t/p/w500/fight-club.jpg',
  };

  describe('valid values', () => {
    it('should return true for a valid favorite movie', () => {
      expect(isFavoriteMovie(validMovie)).toBe(true);
    });

    it('should return true when posterUrl is null', () => {
      expect(
        isFavoriteMovie({
          ...validMovie,
          posterUrl: null,
        }),
      ).toBe(true);
    });

    it('should return true when additional properties are provided', () => {
      expect(
        isFavoriteMovie({
          ...validMovie,
          overview: 'Movie description',
        }),
      ).toBe(true);
    });
  });

  describe('invalid values', () => {
    it.each([
      ['null', null],
      ['undefined', undefined],
      ['string', 'invalid'],
      ['number', 123],
      ['boolean', true],
      ['empty object', {}],
      ['empty array', []],
    ])('should return false for %s', (_, value) => {
      expect(isFavoriteMovie(value)).toBe(false);
    });
  });

  describe('invalid properties', () => {
    it.each([
      ['string', '550'],
      ['null', null],
      ['undefined', undefined],
      ['boolean', true],
    ])('should return false when id is %s', (_, id) => {
      expect(isFavoriteMovie({ ...validMovie, id })).toBe(false);
    });

    it.each([
      ['number', 123],
      ['null', null],
      ['undefined', undefined],
      ['boolean', true],
    ])('should return false when title is %s', (_, title) => {
      expect(isFavoriteMovie({ ...validMovie, title })).toBe(false);
    });

    it.each([
      ['number', 123],
      ['undefined', undefined],
      ['boolean', true],
      ['object', {}],
    ])('should return false when posterUrl is %s', (_, posterUrl) => {
      expect(isFavoriteMovie({ ...validMovie, posterUrl })).toBe(false);
    });
  });

  describe('missing properties', () => {
    it('should return false when id is missing', () => {
      expect(
        isFavoriteMovie({
          title: validMovie.title,
          posterUrl: validMovie.posterUrl,
        }),
      ).toBe(false);
    });

    it('should return false when title is missing', () => {
      expect(
        isFavoriteMovie({
          id: validMovie.id,
          posterUrl: validMovie.posterUrl,
        }),
      ).toBe(false);
    });

    it('should return false when posterUrl is missing', () => {
      expect(
        isFavoriteMovie({
          id: validMovie.id,
          title: validMovie.title,
        }),
      ).toBe(false);
    });
  });
});
