import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { Loading } from './loading';

describe('Loading', () => {
  let fixture: ComponentFixture<Loading>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Loading],
    }).compileComponents();

    fixture = TestBed.createComponent(Loading);
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the loading spinner', () => {
    const spinner = element.querySelector('.animate-spin');

    expect(spinner).not.toBeNull();
  });

  it('should center the loading spinner', () => {
    const container = element.querySelector('div');

    expect(container?.classList).toContain('flex');
    expect(container?.classList).toContain('items-center');
    expect(container?.classList).toContain('justify-center');
  });

  it('should display a fullscreen overlay', () => {
    const container = element.querySelector('div');

    expect(container?.classList).toContain('h-screen');
    expect(container?.classList).toContain('w-screen');
    expect(container?.classList).toContain('absolute');
    expect(container?.classList).toContain('inset-0');
    expect(container?.classList).toContain('bg-zinc-950');
  });

  it('should apply spinner styles', () => {
    const spinner = element.querySelector('.animate-spin');

    expect(spinner?.classList).toContain('h-10');
    expect(spinner?.classList).toContain('w-10');
    expect(spinner?.classList).toContain('rounded-full');
    expect(spinner?.classList).toContain('border-4');
    expect(spinner?.classList).toContain('border-red-600');
    expect(spinner?.classList).toContain('border-t-transparent');
  });
});
