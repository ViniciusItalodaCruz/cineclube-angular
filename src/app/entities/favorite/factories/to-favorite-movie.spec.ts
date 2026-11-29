import { describe, expect, it } from 'vitest';

import { FavoriteMovieSource } from '../models/favorite-movie.model';
import { toFavoriteMovie } from './to-favorite-movie';

describe('toFavoriteMovie', () => {
  const movie: FavoriteMovieSource = {
    id: 550,
    title: 'Clube da Luta',
    poster_path: '/fight-club.jpg',
  };

  it('should transform a movie into a favorite movie', () => {
    expect(toFavoriteMovie(movie)).toEqual({
      id: 550,
      title: 'Clube da Luta',
      posterUrl: 'https://image.tmdb.org/t/p/w500/fight-club.jpg',
    });
  });

  it('should return null posterUrl when poster_path is null', () => {
    expect(
      toFavoriteMovie({
        ...movie,
        poster_path: null,
      }),
    ).toEqual({
      id: 550,
      title: 'Clube da Luta',
      posterUrl: null,
    });
  });

  it('should return null posterUrl when poster_path is empty', () => {
    expect(
      toFavoriteMovie({
        ...movie,
        poster_path: '',
      }),
    ).toEqual({
      id: 550,
      title: 'Clube da Luta',
      posterUrl: null,
    });
  });

  it('should not mutate the original movie', () => {
    const source = Object.freeze({ ...movie });

    toFavoriteMovie(source);

    expect(source).toEqual(movie);
  });

  it('should return a new object on each call', () => {
    const first = toFavoriteMovie(movie);
    const second = toFavoriteMovie(movie);

    expect(first).toEqual(second);
    expect(first).not.toBe(second);
  });
});
