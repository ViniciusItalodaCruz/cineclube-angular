import { map, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import type { MovieDetails } from '../models/movie-details.model';
import type { Movie, TrendingMovie } from '../models/movie.model';
import type { SearchMoviesResponse, TrendingMoviesResponse } from '../dto/movie-response.dto';
@Injectable({ providedIn: 'root' })
export class MoviesService {
  private readonly http = inject(HttpClient);

  getTrendingMovies(): Observable<TrendingMovie[]> {
    return this.http
      .get<TrendingMoviesResponse>('/api/movies/trending')
      .pipe(map(({ results }) => results));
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
