import { RouterLink } from '@angular/router';
import { Component, input, output } from '@angular/core';
import { LucideFilm, LucideTrash } from '@lucide/angular';

import { Movie } from '@/entities/movie/models/movie.model';

@Component({
  imports: [RouterLink, LucideFilm, LucideTrash],
  selector: 'app-movie-card',
  templateUrl: './movie-card.html',
})
export class MovieCard {
  readonly movie = input.required<Pick<Movie, 'id' | 'title' | 'posterUrl'>>();
  readonly removable = input(false);

  readonly remove = output<number>();
}
