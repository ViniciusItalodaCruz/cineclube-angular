import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Pagination } from './pagination';

describe('Pagination', () => {
  let fixture: ComponentFixture<Pagination>;
  let element: HTMLElement;

  function render(page: number, totalPages: number): void {
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('totalPages', totalPages);
    fixture.detectChanges();
  }

  function getButtons(): NodeListOf<HTMLButtonElement> {
    return element.querySelectorAll<HTMLButtonElement>('button');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pagination],
    }).compileComponents();

    fixture = TestBed.createComponent(Pagination);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render(1, 5);

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('rendering', () => {
    it('should render pagination when there is more than one page', () => {
      render(1, 5);

      expect(element.querySelector('nav')).not.toBeNull();
      expect(getButtons()).toHaveLength(2);
    });

    it.each([0, 1])('should not render pagination with %s total pages', (totalPages) => {
      render(1, totalPages);

      expect(element.querySelector('nav')).toBeNull();
    });

    it('should display the current page and total pages', () => {
      render(2, 5);

      expect(element.querySelector('span')?.textContent?.trim()).toBe('2 de 5');
    });

    it('should provide an accessible navigation label', () => {
      render(1, 5);

      expect(element.querySelector('nav')?.getAttribute('aria-label')).toBe('Paginação');
    });

    it('should update pagination when inputs change', () => {
      render(1, 5);
      render(3, 10);

      expect(element.querySelector('span')?.textContent?.trim()).toBe('3 de 10');
    });
  });

  describe('navigation state', () => {
    it('should disable the previous button on the first page', () => {
      render(1, 5);

      const [previousButton, nextButton] = getButtons();

      expect(previousButton.disabled).toBe(true);
      expect(nextButton.disabled).toBe(false);
    });

    it('should disable the next button on the last page', () => {
      render(5, 5);

      const [previousButton, nextButton] = getButtons();

      expect(previousButton.disabled).toBe(false);
      expect(nextButton.disabled).toBe(true);
    });

    it('should enable both buttons on an intermediate page', () => {
      render(3, 5);

      const [previousButton, nextButton] = getButtons();

      expect(previousButton.disabled).toBe(false);
      expect(nextButton.disabled).toBe(false);
    });
  });

  describe('page change', () => {
    it('should emit the previous page when clicking previous', () => {
      render(3, 5);

      const pageChangeSpy = vi.fn();
      fixture.componentInstance.pageChange.subscribe(pageChangeSpy);

      const [previousButton] = getButtons();

      previousButton.click();

      expect(pageChangeSpy).toHaveBeenCalledExactlyOnceWith(2);
    });

    it('should emit the next page when clicking next', () => {
      render(3, 5);

      const pageChangeSpy = vi.fn();
      fixture.componentInstance.pageChange.subscribe(pageChangeSpy);

      const [, nextButton] = getButtons();

      nextButton.click();

      expect(pageChangeSpy).toHaveBeenCalledExactlyOnceWith(4);
    });

    it('should not emit previous page when already on the first page', () => {
      render(1, 5);

      const pageChangeSpy = vi.fn();
      fixture.componentInstance.pageChange.subscribe(pageChangeSpy);

      fixture.componentInstance.previous();

      expect(pageChangeSpy).not.toHaveBeenCalled();
    });

    it('should not emit next page when already on the last page', () => {
      render(5, 5);

      const pageChangeSpy = vi.fn();
      fixture.componentInstance.pageChange.subscribe(pageChangeSpy);

      fixture.componentInstance.next();

      expect(pageChangeSpy).not.toHaveBeenCalled();
    });
  });
});
