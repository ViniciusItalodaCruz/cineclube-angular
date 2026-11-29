import { describe, expect, it } from 'vitest';

import type { TrendingMovie } from '@entities/movie';

import { createTrendingSlides } from './trending-slides.factory';

describe('createTrendingSlides', () => {
  const firstMovie: TrendingMovie = {
    id: 550,
    title: 'Clube da Luta',
    overview: 'Um homem desiludido cria um clube de luta.',
    backdrop_path: '/fight-club.jpg',
    poster_path: '/fight-club-poster.jpg',
  };

  const secondMovie: TrendingMovie = {
    id: 155,
    title: 'Batman: O Cavaleiro das Trevas',
    overview: 'Batman enfrenta o Coringa.',
    backdrop_path: '/dark-knight.jpg',
    poster_path: null,
  };

  function createMovies(
    count: number,
    backdropPath: string | null = '/backdrop.jpg',
  ): TrendingMovie[] {
    return Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      title: `Filme ${index + 1}`,
      overview: `Sinopse ${index + 1}`,
      backdrop_path: backdropPath,
      poster_path: `/poster-${index + 1}.jpg`,
    }));
  }

  it('should transform trending movies into hero slides', () => {
    expect(createTrendingSlides([firstMovie, secondMovie])).toEqual([
      {
        id: 550,
        title: 'Clube da Luta',
        overview: 'Um homem desiludido cria um clube de luta.',
        backdropUrl: 'https://image.tmdb.org/t/p/w1280/fight-club.jpg',
      },
      {
        id: 155,
        title: 'Batman: O Cavaleiro das Trevas',
        overview: 'Batman enfrenta o Coringa.',
        backdropUrl: 'https://image.tmdb.org/t/p/w1280/dark-knight.jpg',
      },
    ]);
  });

  it('should return an empty array when no movies are provided', () => {
    expect(createTrendingSlides([])).toEqual([]);
  });

  it.each([null, ''])('should ignore movies when backdrop_path is %j', (backdrop_path) => {
    expect(
      createTrendingSlides([
        {
          ...firstMovie,
          backdrop_path,
        },
        secondMovie,
      ]),
    ).toEqual([
      {
        id: secondMovie.id,
        title: secondMovie.title,
        overview: secondMovie.overview,
        backdropUrl: 'https://image.tmdb.org/t/p/w1280/dark-knight.jpg',
      },
    ]);
  });

  it('should keep movies that have a backdrop even when they come after movies without one', () => {
    const movies = createTrendingSlides([
      {
        ...firstMovie,
        backdrop_path: null,
      },
      ...createMovies(5),
    ]);

    expect(movies).toHaveLength(5);
    expect(movies.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5]);
  });

  it('should return at most five slides', () => {
    const movies = createTrendingSlides(createMovies(8));

    expect(movies).toHaveLength(5);
    expect(movies.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5]);
  });

  it('should preserve the original movie order', () => {
    const movies = createTrendingSlides([secondMovie, firstMovie]);

    expect(movies.map(({ id }) => id)).toEqual([155, 550]);
  });

  it('should not mutate the original movies', () => {
    const movies = [Object.freeze({ ...firstMovie }), Object.freeze({ ...secondMovie })];

    createTrendingSlides(movies);

    expect(movies).toEqual([firstMovie, secondMovie]);
  });

  it('should return a new array on each call', () => {
    const movies = [firstMovie, secondMovie];

    const first = createTrendingSlides(movies);
    const second = createTrendingSlides(movies);

    expect(first).toEqual(second);
    expect(first).not.toBe(second);
  });

  it('should return new slide objects on each call', () => {
    const movies = [firstMovie];

    const [first] = createTrendingSlides(movies);
    const [second] = createTrendingSlides(movies);

    expect(first).toEqual(second);
    expect(first).not.toBe(second);
  });
});
