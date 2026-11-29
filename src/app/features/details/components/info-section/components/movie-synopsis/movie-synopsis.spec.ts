import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { MovieSynopsis } from './movie-synopsis';

describe('MovieSynopsis', () => {
  let fixture: ComponentFixture<MovieSynopsis>;
  let element: HTMLElement;

  const overview = 'Um homem desiludido cria um clube de luta clandestino.';

  function render(nextOverview: string, tagline?: string): void {
    fixture.componentRef.setInput('overview', nextOverview);

    if (tagline !== undefined) {
      fixture.componentRef.setInput('tagline', tagline);
    }

    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieSynopsis],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieSynopsis);
    element = fixture.nativeElement;
  });

  it('should create the component', () => {
    render(overview);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the synopsis heading and overview', () => {
    render(overview);

    expect(element.querySelector('h2')?.textContent?.trim()).toBe('Sinopse');
    expect(element.textContent).toContain(overview);
  });

  it('should render the tagline between quotes', () => {
    render(overview, 'Mischief. Mayhem. Soap.');

    expect(element.querySelector('p.italic')?.textContent?.trim()).toBe(
      '"Mischief. Mayhem. Soap."',
    );
  });

  it('should hide the tagline when it is empty', () => {
    render(overview, '');

    expect(element.querySelector('p.italic')).toBeNull();
  });

  it('should hide the tagline by default', () => {
    render(overview);

    expect(fixture.componentInstance.tagline()).toBe('');
    expect(element.querySelector('p.italic')).toBeNull();
  });

  it('should show a fallback when the overview is empty', () => {
    render('', 'Tagline');

    expect(element.textContent).toContain('Sinopse não disponível.');
  });

  it('should update the synopsis when the inputs change', () => {
    render(overview, 'Primeira tagline');

    render('Nova sinopse.', 'Nova tagline');

    expect(element.textContent).toContain('Nova sinopse.');
    expect(element.textContent).not.toContain(overview);
    expect(element.querySelector('p.italic')?.textContent?.trim()).toBe('"Nova tagline"');
  });
});
