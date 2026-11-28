import { forkJoin, map } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';

import { Loading } from '@shared/ui/components';
import { createTrendingSlides, HeroSlider } from '@features/home';
import { MoviesService, createMovieRowItems, MovieRow } from '@entities/movie';

@Component({
  imports: [AsyncPipe, HeroSlider, MovieRow, Loading],
  selector: 'app-landing-page',
  templateUrl: './lp.page.html',
})
export class LandingPage {
  private readonly moviesService = inject(MoviesService);

  readonly pageData$ = forkJoin({
    trendingMovies: this.moviesService.getTrendingMovies(),
    nowPlayingMovies: this.moviesService.getNowPlayingMovies(),
  }).pipe(
    map(({ trendingMovies, nowPlayingMovies }) => ({
      slides: createTrendingSlides(trendingMovies),
      movieCards: createMovieRowItems(trendingMovies),
      nowPlayingMovies,
    })),
  );
}
