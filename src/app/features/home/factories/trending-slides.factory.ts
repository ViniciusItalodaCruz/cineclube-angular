import type { TrendingMovie } from '@entities/movie';

export function createTrendingSlides(movies: TrendingMovie[]) {
  return movies
    .filter((movie) => !!movie.backdrop_path)
    .slice(0, 5)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      overview: movie.overview,
      backdropUrl: `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`,
    }));
}
