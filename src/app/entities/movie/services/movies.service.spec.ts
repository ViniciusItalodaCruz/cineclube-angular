import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { Movie, TrendingMovie } from '../models/movie.model';
import { MoviesService } from './movies.service';

describe('MoviesService', () => {
  let service: MoviesService;
  let httpTesting: HttpTestingController;

  const trendingMovies: TrendingMovie[] = [
    {
      id: 550,
      title: 'Clube da Luta',
      overview: 'Movie description',
      backdrop_path: '/backdrop.jpg',
      poster_path: '/poster.jpg',
    },
  ];

  const movies: Movie[] = [
    {
      id: 550,
      title: 'Clube da Luta',
      posterUrl: 'https://image.tmdb.org/t/p/w342/poster.jpg',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MoviesService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(MoviesService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  describe('getTrendingMovies', () => {
    it('should fetch trending movies and return only the results', async () => {
      const response = firstValueFrom(service.getTrendingMovies());

      const request = httpTesting.expectOne({
        method: 'GET',
        url: '/api/movies/trending',
      });

      request.flush({
        results: trendingMovies,
      });

      expect(await response).toEqual(trendingMovies);
    });

    it('should return an empty array when there are no trending movies', async () => {
      const response = firstValueFrom(service.getTrendingMovies());

      const request = httpTesting.expectOne('/api/movies/trending');

      request.flush({
        results: [],
      });

      expect(await response).toEqual([]);
    });

    it('should propagate HTTP errors', async () => {
      const response = firstValueFrom(service.getTrendingMovies());

      const request = httpTesting.expectOne('/api/movies/trending');

      request.flush(
        { message: 'Internal server error' },
        {
          status: 500,
          statusText: 'Internal Server Error',
        },
      );

      await expect(response).rejects.toMatchObject({
        status: 500,
        error: {
          message: 'Internal server error',
        },
      });
    });
  });

  describe('getNowPlayingMovies', () => {
    it('should fetch now playing movies and return only the results', async () => {
      const response = firstValueFrom(service.getNowPlayingMovies());

      const request = httpTesting.expectOne({
        method: 'GET',
        url: '/api/movies/now-playing',
      });

      request.flush({
        results: movies,
      });

      expect(await response).toEqual(movies);
    });

    it('should return an empty array when there are no movies', async () => {
      const response = firstValueFrom(service.getNowPlayingMovies());

      const request = httpTesting.expectOne('/api/movies/now-playing');

      request.flush({
        results: [],
      });

      expect(await response).toEqual([]);
    });

    it('should propagate HTTP errors', async () => {
      const response = firstValueFrom(service.getNowPlayingMovies());

      const request = httpTesting.expectOne('/api/movies/now-playing');

      request.flush(null, {
        status: 503,
        statusText: 'Service Unavailable',
      });

      await expect(response).rejects.toMatchObject({
        status: 503,
      });
    });
  });

  describe('getMovieDetails', () => {
    it('should fetch movie details by id', async () => {
      const movieDetails = {
        id: 550,
        title: 'Clube da Luta',
        overview: 'Movie description',
        runtime: 139,
        release_date: '1999-10-15',
      };

      const response = firstValueFrom(service.getMovieDetails(550));

      const request = httpTesting.expectOne({
        method: 'GET',
        url: '/api/movies/550',
      });

      request.flush(movieDetails);

      expect(await response).toEqual(movieDetails);
    });

    it('should use the provided movie id in the request URL', async () => {
      const response = firstValueFrom(service.getMovieDetails(155));

      const request = httpTesting.expectOne({
        method: 'GET',
        url: '/api/movies/155',
      });

      request.flush({
        id: 155,
        title: 'Batman',
      });

      expect(await response).toMatchObject({
        id: 155,
        title: 'Batman',
      });
    });

    it('should propagate a not found error', async () => {
      const response = firstValueFrom(service.getMovieDetails(999));

      const request = httpTesting.expectOne('/api/movies/999');

      request.flush(null, {
        status: 404,
        statusText: 'Not Found',
      });

      await expect(response).rejects.toMatchObject({
        status: 404,
      });
    });
  });

  describe('searchMovies', () => {
    const searchResponse = {
      page: 1,
      totalPages: 1,
      totalResults: 1,
      results: movies,
    };

    function expectSearchRequest(query: string, page: number) {
      const request = httpTesting.expectOne(({ url }) => url === '/api/movies/search');

      expect(request.request.method).toBe('GET');
      expect(request.request.params.get('query')).toBe(query);
      expect(request.request.params.get('page')).toBe(String(page));

      return request;
    }

    it('should search movies using the provided query', async () => {
      const response = firstValueFrom(service.searchMovies('Batman'));

      const request = expectSearchRequest('Batman', 1);

      request.flush(searchResponse);

      expect(await response).toEqual(searchResponse);
    });

    it('should use page one by default', async () => {
      const response = firstValueFrom(service.searchMovies('Batman'));

      const request = expectSearchRequest('Batman', 1);

      request.flush(searchResponse);

      expect(await response).toEqual(searchResponse);
    });

    it('should use the provided page number', async () => {
      const response = firstValueFrom(service.searchMovies('Batman', 3));

      const request = expectSearchRequest('Batman', 3);

      request.flush({
        ...searchResponse,
        page: 3,
        totalPages: 5,
      });

      expect(await response).toEqual({
        ...searchResponse,
        page: 3,
        totalPages: 5,
      });
    });

    it('should handle queries containing special characters', async () => {
      const query = 'Batman & Robin';

      const response = firstValueFrom(service.searchMovies(query));

      const request = expectSearchRequest(query, 1);

      expect(request.request.urlWithParams).toContain('%26');

      request.flush(searchResponse);

      expect(await response).toEqual(searchResponse);
    });

    it('should return the response when no movies are found', async () => {
      const emptyResponse = {
        page: 1,
        totalPages: 0,
        totalResults: 0,
        results: [],
      };

      const response = firstValueFrom(service.searchMovies('Unknown movie'));

      const request = expectSearchRequest('Unknown movie', 1);

      request.flush(emptyResponse);

      expect(await response).toEqual(emptyResponse);
    });

    it('should propagate HTTP errors', async () => {
      const response = firstValueFrom(service.searchMovies('Batman'));

      const request = expectSearchRequest('Batman', 1);

      request.flush(null, {
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(response).rejects.toMatchObject({
        status: 500,
      });
    });
  });
});
