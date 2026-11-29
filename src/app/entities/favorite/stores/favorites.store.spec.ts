import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STORAGE_KEYS } from '@/shared/constants/storage';

import type { FavoriteMovie } from '../models/favorite-movie.model';
import { FavoritesStore } from './favorites.store';

describe('FavoritesStore', () => {
  let store: FavoritesStore;

  const firstMovie: FavoriteMovie = {
    id: 550,
    title: 'Clube da Luta',
    posterUrl: 'https://image.tmdb.org/t/p/w500/fight-club.jpg',
  };

  const secondMovie: FavoriteMovie = {
    id: 155,
    title: 'Batman: O Cavaleiro das Trevas',
    posterUrl: null,
  };

  function initialize(): void {
    store = TestBed.inject(FavoritesStore);
    TestBed.tick();
  }

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [FavoritesStore],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  describe('initialization', () => {
    it('should have the correct initial state before initialization', () => {
      store = TestBed.inject(FavoritesStore);

      expect(store.movies()).toEqual([]);
      expect(store.count()).toBe(0);
      expect(store.isEmpty()).toBe(true);
      expect(store.isReady()).toBe(false);
      expect(store.hasStorageError()).toBe(false);
    });

    it('should initialize with an empty list when storage is empty', () => {
      initialize();

      expect(store.movies()).toEqual([]);
      expect(store.isReady()).toBe(true);
      expect(store.hasStorageError()).toBe(false);
    });

    it('should load favorites from localStorage', () => {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify([firstMovie, secondMovie]));

      initialize();

      expect(store.movies()).toEqual([firstMovie, secondMovie]);
      expect(store.count()).toBe(2);
      expect(store.isEmpty()).toBe(false);
      expect(store.isReady()).toBe(true);
    });

    it('should filter invalid movies from storage', () => {
      localStorage.setItem(
        STORAGE_KEYS.FAVORITES,
        JSON.stringify([firstMovie, { id: 'invalid', title: 'Invalid movie' }, secondMovie]),
      );

      initialize();

      expect(store.movies()).toEqual([firstMovie, secondMovie]);
      expect(store.count()).toBe(2);
      expect(store.hasStorageError()).toBe(false);
    });

    it('should ignore stored values that are not arrays', () => {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(firstMovie));

      initialize();

      expect(store.movies()).toEqual([]);
      expect(store.isReady()).toBe(true);
      expect(store.hasStorageError()).toBe(false);
    });
  });

  describe('add', () => {
    beforeEach(() => {
      initialize();
    });

    it('should add a favorite movie', () => {
      store.add(firstMovie);

      expect(store.movies()).toEqual([firstMovie]);
      expect(store.count()).toBe(1);
      expect(store.isEmpty()).toBe(false);
    });

    it('should add new movies at the beginning of the list', () => {
      store.add(firstMovie);
      store.add(secondMovie);

      expect(store.movies()).toEqual([secondMovie, firstMovie]);
    });

    it('should not add duplicate movies', () => {
      store.add(firstMovie);

      store.add({
        ...firstMovie,
        title: 'Updated title',
      });

      expect(store.movies()).toEqual([firstMovie]);
      expect(store.count()).toBe(1);
    });

    it('should persist added movies', () => {
      store.add(firstMovie);

      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBe(JSON.stringify([firstMovie]));
    });
  });

  describe('remove', () => {
    beforeEach(() => {
      initialize();

      store.add(firstMovie);
      store.add(secondMovie);
    });

    it('should remove a favorite movie by id', () => {
      store.remove(firstMovie.id);

      expect(store.movies()).toEqual([secondMovie]);
      expect(store.count()).toBe(1);
    });

    it('should preserve movies when removing an unknown id', () => {
      store.remove(999);

      expect(store.movies()).toEqual([secondMovie, firstMovie]);
    });

    it('should persist the updated list after removing a movie', () => {
      store.remove(firstMovie.id);

      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBe(JSON.stringify([secondMovie]));
    });
  });

  describe('isFavorite', () => {
    beforeEach(() => {
      initialize();
    });

    it('should return true when the movie is a favorite', () => {
      store.add(firstMovie);

      expect(store.isFavorite(firstMovie.id)).toBe(true);
    });

    it('should return false when the movie is not a favorite', () => {
      expect(store.isFavorite(firstMovie.id)).toBe(false);
    });

    it('should return false after removing a favorite movie', () => {
      store.add(firstMovie);
      store.remove(firstMovie.id);

      expect(store.isFavorite(firstMovie.id)).toBe(false);
    });
  });

  describe('toggle', () => {
    beforeEach(() => {
      initialize();
    });

    it('should add a movie when it is not a favorite', () => {
      store.toggle(firstMovie);

      expect(store.movies()).toEqual([firstMovie]);
      expect(store.isFavorite(firstMovie.id)).toBe(true);
    });

    it('should remove a movie when it is already a favorite', () => {
      store.add(firstMovie);
      store.toggle(firstMovie);

      expect(store.movies()).toEqual([]);
      expect(store.isFavorite(firstMovie.id)).toBe(false);
    });
  });

  describe('clear', () => {
    beforeEach(() => {
      initialize();

      store.add(firstMovie);
      store.add(secondMovie);
    });

    it('should remove all favorite movies', () => {
      store.clear();

      expect(store.movies()).toEqual([]);
      expect(store.count()).toBe(0);
      expect(store.isEmpty()).toBe(true);
    });

    it('should persist an empty list', () => {
      store.clear();

      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBe(JSON.stringify([]));
    });
  });

  describe('before initialization', () => {
    beforeEach(() => {
      store = TestBed.inject(FavoritesStore);
    });

    it('should not add movies before initialization', () => {
      store.add(firstMovie);

      expect(store.movies()).toEqual([]);
      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBeNull();
    });

    it('should not remove movies before initialization', () => {
      store.remove(firstMovie.id);

      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBeNull();
    });

    it('should not clear movies before initialization', () => {
      store.clear();

      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBeNull();
    });

    it('should not toggle movies before initialization', () => {
      store.toggle(firstMovie);

      expect(store.movies()).toEqual([]);
      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBeNull();
    });
  });

  describe('storage errors', () => {
    it('should handle invalid JSON stored in localStorage', () => {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, 'invalid-json');

      initialize();

      expect(store.movies()).toEqual([]);
      expect(store.hasStorageError()).toBe(true);
      expect(store.isReady()).toBe(true);
    });

    it('should handle localStorage read errors', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
        throw new Error('Storage unavailable');
      });

      initialize();

      expect(store.movies()).toEqual([]);
      expect(store.hasStorageError()).toBe(true);
      expect(store.isReady()).toBe(true);
    });

    it('should handle localStorage write errors without losing state', () => {
      initialize();

      vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
        throw new Error('Storage quota exceeded');
      });

      store.add(firstMovie);

      expect(store.movies()).toEqual([firstMovie]);
      expect(store.count()).toBe(1);
      expect(store.hasStorageError()).toBe(true);
      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBeNull();
    });

    it('should clear the storage error after a successful write', () => {
      initialize();

      vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
        throw new Error('Storage quota exceeded');
      });

      store.add(firstMovie);

      expect(store.hasStorageError()).toBe(true);

      store.add(secondMovie);

      expect(store.hasStorageError()).toBe(false);
      expect(store.movies()).toEqual([secondMovie, firstMovie]);

      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBe(
        JSON.stringify([secondMovie, firstMovie]),
      );
    });
  });
});
