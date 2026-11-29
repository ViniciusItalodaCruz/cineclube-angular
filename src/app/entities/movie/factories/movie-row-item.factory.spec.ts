import { describe, expect, it } from 'vitest';

import type { TrendingMovie } from '../models/movie.model';
import { createMovieRowItems } from './movie-row-item.factory';

describe('createMovieRowItems', () => {
  const firstMovie: TrendingMovie = {
    id: 550,
    title: 'Clube da Luta',
    overview: 'Movie description',
    backdrop_path: '/fight-club-backdrop.jpg',
    poster_path: '/fight-club.jpg',
  };

  const secondMovie: TrendingMovie = {
    id: 155,
    title: 'Batman: O Cavaleiro das Trevas',
    overview: 'Movie description',
    backdrop_path: null,
    poster_path: null,
  };

  it('should transform trending movies into movie row items', () => {
    expect(createMovieRowItems([firstMovie, secondMovie])).toEqual([
      {
        id: 550,
        title: 'Clube da Luta',
        posterUrl: 'https://image.tmdb.org/t/p/w342/fight-club.jpg',
      },
      {
        id: 155,
        title: 'Batman: O Cavaleiro das Trevas',
        posterUrl: null,
      },
    ]);
  });

  it('should return an empty array when no movies are provided', () => {
    expect(createMovieRowItems([])).toEqual([]);
  });

  it.each([null, ''])('should return null posterUrl when poster_path is %j', (poster_path) => {
    expect(
      createMovieRowItems([
        {
          ...firstMovie,
          poster_path,
        },
      ]),
    ).toEqual([
      {
        id: firstMovie.id,
        title: firstMovie.title,
        posterUrl: null,
      },
    ]);
  });

  it('should preserve the original movie order', () => {
    const movies = createMovieRowItems([secondMovie, firstMovie]);

    expect(movies.map(({ id }) => id)).toEqual([155, 550]);
  });

  it('should not mutate the original movies', () => {
    const movies = Object.freeze([
      Object.freeze({ ...firstMovie }),
      Object.freeze({ ...secondMovie }),
    ]);

    createMovieRowItems(movies);

    expect(movies).toEqual([firstMovie, secondMovie]);
  });

  it('should return a new array on each call', () => {
    const movies = [firstMovie, secondMovie];

    const first = createMovieRowItems(movies);
    const second = createMovieRowItems(movies);

    expect(first).toEqual(second);
    expect(first).not.toBe(second);
  });

  it('should return new movie objects on each call', () => {
    const movies = [firstMovie];

    const [first] = createMovieRowItems(movies);
    const [second] = createMovieRowItems(movies);

    expect(first).toEqual(second);
    expect(first).not.toBe(second);
  });
});
