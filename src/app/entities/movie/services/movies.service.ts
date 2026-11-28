import { map, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import type {
  Movie,
  MovieDetails,
  TrendingMovie,
  SearchMoviesResponse,
  TrendingMoviesResponse,
} from '@entities/movie';
import { createMovieRowItems } from '@entities/movie';

@Injectable({ providedIn: 'root' })
export class MoviesService {
  private readonly http = inject(HttpClient);

  getTrendingMovies(): Observable<TrendingMovie[]> {
    return this.http
      .get<TrendingMoviesResponse>('/api/movies/trending')
      .pipe(map(({ results }) => results));
  }

  getTrendingCards(): Observable<Movie[]> {
    return this.getTrendingMovies().pipe(map(createMovieRowItems));
  }

  getTrendingSlides() {
    return this.getTrendingMovies().pipe(
      map((movies) =>
        movies
          .filter((movie) => !!movie.backdrop_path)
          .slice(0, 5)
          .map((movie) => ({
            id: movie.id,
            title: movie.title,
            overview: movie.overview,
            backdropUrl: `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`,
          })),
      ),
    );
  }

  getNowPlayingMovies(): Observable<Movie[]> {
    return this.http
      .get<{ results: Movie[] }>('/api/movies/now-playing')
      .pipe(map(({ results }) => results));
  }

  getMovieDetails(id: number): Observable<MovieDetails> {
    return this.http.get<MovieDetails>(`/api/movies/${id}`);
  }

  searchMovies(query: string, page = 1): Observable<SearchMoviesResponse> {
    return this.http.get<SearchMoviesResponse>('/api/movies/search', {
      params: {
        query,
        page,
      },
    });
  }
}
