import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '',
    renderMode: RenderMode.Server,
  },
  {
    path: 'filmes/:id/detalhes',
    renderMode: RenderMode.Server,
  },
  {
    path: 'favoritos',
    renderMode: RenderMode.Client,
  },
  {
    path: 'busca',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Server,
  },
];
