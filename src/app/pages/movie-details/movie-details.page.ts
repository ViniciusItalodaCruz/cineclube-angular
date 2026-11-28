import { AsyncPipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Component, inject } from '@angular/core';
import { distinctUntilChanged, map, switchMap } from 'rxjs';

import { MoviesService } from '@entities/movie';
import { Loading } from '@/shared/ui/components';
import { InfoSection } from '@/domains/details/components';

@Component({
  selector: 'app-movie-details',
  imports: [AsyncPipe, InfoSection, Loading],
  templateUrl: './movie-details.page.html',
})
export class MovieDetailsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly moviesService = inject(MoviesService);

  readonly movie$ = this.route.paramMap.pipe(
    map((params) => Number(params.get('id'))),
    distinctUntilChanged(),
    switchMap((id) => this.moviesService.getMovieDetails(id)),
  );
}
