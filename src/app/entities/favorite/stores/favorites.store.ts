import { afterNextRender, computed, Injectable, signal } from '@angular/core';

import { STORAGE_KEYS } from '@/shared/constants/storage';
import { isFavoriteMovie } from '../utils/is-favorite-movie';
import type { FavoriteMovie } from '../models/favorite-movie.model';

@Injectable({ providedIn: 'root' })
export class FavoritesStore {
  private readonly favoriteMoviesState = signal<readonly FavoriteMovie[]>([]);
  private readonly isInitialized = signal(false);
  private readonly hasPersistenceError = signal(false);

  readonly movies = this.favoriteMoviesState.asReadonly();
  readonly isReady = this.isInitialized.asReadonly();
  readonly hasStorageError = this.hasPersistenceError.asReadonly();

  readonly count = computed(() => this.movies().length);
  readonly isEmpty = computed(() => this.count() === 0);

  constructor() {
    afterNextRender(() => {
      this.loadFavorites();
    });
  }

  isFavorite(movieId: number): boolean {
    return this.movies().some((movie) => movie.id === movieId);
  }

  add(movie: FavoriteMovie): void {
    if (!this.isReady() || this.isFavorite(movie.id)) return;

    this.updateAndPersistMovies([movie, ...this.movies()]);
  }

  remove(movieId: number): void {
    if (!this.isReady()) return;

    this.updateAndPersistMovies(this.movies().filter((movie) => movie.id !== movieId));
  }

  toggle(movie: FavoriteMovie): void {
    if (this.isFavorite(movie.id)) {
      this.remove(movie.id);
    } else {
      this.add(movie);
    }
  }

  clear(): void {
    if (!this.isReady()) return;

    this.updateAndPersistMovies([]);
  }

  private loadFavorites(): void {
    try {
      const storedFavorites = localStorage.getItem(STORAGE_KEYS.FAVORITES);

      if (storedFavorites) {
        const parsedFavorites: unknown = JSON.parse(storedFavorites);

        if (Array.isArray(parsedFavorites)) {
          this.favoriteMoviesState.set(parsedFavorites.filter(isFavoriteMovie));
        }
      }
    } catch {
      this.hasPersistenceError.set(true);
    } finally {
      this.isInitialized.set(true);
    }
  }

  private updateAndPersistMovies(movies: readonly FavoriteMovie[]): void {
    this.favoriteMoviesState.set(movies);

    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(movies));
      this.hasPersistenceError.set(false);
    } catch {
      this.hasPersistenceError.set(true);
    }
  }
}
