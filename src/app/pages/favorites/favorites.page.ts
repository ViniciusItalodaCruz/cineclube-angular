import { RouterLink } from '@angular/router';
import { LucideHeart } from '@lucide/angular';
import { Component, inject } from '@angular/core';

import { Link } from '@shared/ui/components';
import { MovieCard } from '@entities/movie';
import { FavoritesStore } from '@entities/favorite';
@Component({
  imports: [LucideHeart, RouterLink, Link, MovieCard],
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
})
export class FavoritesPage {
  private readonly store = inject(FavoritesStore);

  readonly movies = this.store.movies;
  readonly count = this.store.count;
  readonly isEmpty = this.store.isEmpty;
  readonly isReady = this.store.isReady;

  removeFavorite(id: number): void {
    this.store.remove(id);
  }
}
