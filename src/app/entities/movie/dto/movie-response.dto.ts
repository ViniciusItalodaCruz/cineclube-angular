import type { Movie, TrendingMovie } from '../models/movie.model';

export interface TrendingMoviesResponse {
  results: TrendingMovie[];
}

export interface SearchMoviesResponse {
  page: number;
  totalPages: number;
  totalResults: number;
  results: Movie[];
}
