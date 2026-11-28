import type { Movie, TrendingMovie } from '@entities/movie';

export interface TrendingMoviesResponse {
  results: TrendingMovie[];
}

export interface SearchMoviesResponse {
  page: number;
  totalPages: number;
  totalResults: number;
  results: Movie[];
}
