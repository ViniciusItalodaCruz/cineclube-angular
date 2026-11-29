# Cineclube

Catálogo de filmes para descobrir o que está em alta, o que está em cartaz e o detalhe de cada título. O projeto também é um estudo de Angular moderno: a organização do código, o contrato com a API e os testes fazem parte do que ele se propõe a demonstrar.

O pacote npm e o título da aplicação são `cineclube`. O repositório remoto está nomeado como [marvel-angular-studies](https://github.com/ViniciusItalodaCruz/marvel-angular-studies).

## Índice

- [Apresentação](#apresentação)
- [Funcionalidades](#funcionalidades)
- [Stack tecnológica](#stack-tecnológica)
- [Arquitetura da aplicação](#arquitetura-da-aplicação)
- [Governança arquitetural com ESLint](#governança-arquitetural-com-eslint)
- [Decisões arquiteturais](#decisões-arquiteturais)
- [Angular moderno e gerenciamento de estado](#angular-moderno-e-gerenciamento-de-estado)
- [SSR e estratégias de renderização](#ssr-e-estratégias-de-renderização)
- [Navegação e rotas](#navegação-e-rotas)
- [Integração com o TMDB e camada server-side](#integração-com-o-tmdb-e-camada-server-side)
- [Models, DTOs e factories](#models-dtos-e-factories)
- [Componentes compartilhados e estilização](#componentes-compartilhados-e-estilização)
- [Qualidade de código e testes](#qualidade-de-código-e-testes)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e execução](#instalação-e-execução)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Limitações e possíveis evoluções](#limitações-e-possíveis-evoluções)
- [Autor](#autor)

## Apresentação

O Cineclube consulta o [TMDB](https://www.themoviedb.org/) por meio de um servidor Express e apresenta o catálogo no navegador. A home reúne um slider dos filmes em alta e duas fileiras de cartazes. A busca, os detalhes e os favoritos ficam em rotas próprias.

Além da experiência de descoberta, o repositório exercita decisões de engenharia frontend que estão no código atual:

- componentes standalone, signals e o controle de fluxo `@if`, `@for` e `@switch`;
- RxJS para as chamadas HTTP e para o estado da busca;
- renderização no servidor com prerender, hidratação no cliente e lazy loading de páginas;
- separação entre páginas, features, entidades e UI compartilhada;
- APIs públicas por `index.ts` e restrição de dependências com ESLint;
- transformação de dados em factories, com DTOs e models separados onde o contrato exige;
- persistência local de favoritos e de tema;
- testes de comportamento com Vitest e Angular TestBed.

O documento descreve a implementação presente no repositório. Onde uma leitura é interpretação do desenho, isso está indicado.

## Funcionalidades

### Filmes em alta e em cartaz

A landing page dispara em paralelo `GET /api/movies/trending` e `GET /api/movies/now-playing` com `forkJoin`. A tela só troca o loading pelo conteúdo quando as duas respostas chegam.

Os filmes em alta alimentam o slider e a fileira "Em alta nesta semana". A fileira "Agora no cinema" usa a lista já normalizada pelo servidor, fixa na página 1 e na região `BR`.

### Hero slider

`createTrendingSlides` descarta itens sem `backdrop_path` e fica com os cinco primeiros. Cada slide aponta para `/filmes/:id/detalhes`.

O slider guarda o índice selecionado em um signal. O índice ativo é calculado com o resto da divisão pelo total, então uma seleção fora da faixa continua dentro dos slides existentes. Com dois ou mais slides e intervalo positivo, um `effect` avança o slide a cada 6 segundos, valor definido em `SLIDER.DEFAULT_AUTOPLAY_INTERVAL_MS`. O timer só começa depois de `afterNextRender`, para não depender de APIs de browser durante a renderização no servidor. Indicadores manuais interrompem a cadência atual e reiniciam o ciclo a partir do slide escolhido.

### Carrosséis de cartazes

`MovieRow` mostra até cinco cartazes. A janela visível é uma rotação da lista: o trecho a partir do índice atual vem primeiro e o início da lista completa a janela. A navegação soma ou subtrai uma posição e aplica módulo pelo tamanho da lista, então a fileira é circular.

Os botões anterior e próximo aparecem quando há mais filmes do que cabem no breakpoint corrente. Itens excedentes ficam ocultos com classes responsivas: dois cartazes no mobile, três a partir de `sm` e cinco a partir de `lg`. Sem filmes, a seção mostra "Não há filmes para exibir".

### Busca e paginação

O campo do header navega para `/busca` com `query` e `page=1`. A página observa `queryParamMap`. Query vazia produz o estado `idle`. Query preenchida chama `MoviesService.searchMovies` e passa por `loading`, `success` ou `error`.

A página inválida na query é tratada como página 1, desde que o número não seja inteiro entre 1 e 500. O servidor aplica a mesma faixa e rejeita página fora dela com HTTP 400. O total de páginas exposto ao cliente é limitado a 500, que é o teto usado na validação.

A paginação só é renderizada quando `totalPages` é maior que 1. Trocar de página faz `merge` do query param `page`, preservando o termo.

### Detalhes do filme

A rota `filmes/:id/detalhes` lê o parâmetro `id` e busca `GET /api/movies/:id`. A seção de informação mostra:

- título, título original e ação de favoritar;
- nota, data de lançamento, duração e classificação indicativa do Brasil, quando existirem;
- gêneros;
- sinopse e tagline, com fallback "Sinopse não disponível.";
- direção, idioma original, países e até três produtoras;
- elenco principal, ordenado por `order` e limitado a 12 pessoas;
- onde assistir no Brasil, agrupado em streaming, aluguel, compra, gratuito e com anúncios;
- link do trailer no YouTube, com preferência para o trailer oficial em português.

A resposta do TMDB também pede recomendações, títulos semelhantes e a coleção de imagens. Esses blocos estão tipados em `MovieDetails`, mas não são renderizados.

### Favoritos

O botão da página de detalhes usa `FavoritesStore.toggle`. Um filme já favorito não entra de novo. A lista nova é inserida no início. O botão permanece desabilitado até o store terminar a leitura inicial.

A página `/favoritos` lista os cartazes e permite remover cada um. O header mostra a contagem e substitui valores acima de 99 por `99+`. A coleção fica em `localStorage`, na chave `favorites`.

### Tema

O header aplica a classe `dark` em `document.documentElement`. Na primeira renderização no browser, lê a chave `theme`. Se ela não existir, usa `prefers-color-scheme: dark`. O botão alterna entre claro e escuro e grava `dark` ou `light`.

O Tailwind 4 reconhece esse modo por uma variante customizada em `src/styles.css`:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

Não há listener para mudanças posteriores da preferência do sistema. A escolha salva permanece até um novo clique.

### Layout, carregamento, vazio e acessibilidade

O shell é header fixo, `router-outlet` e footer. As grades de busca e favoritos variam de duas a seis colunas. A home, a busca e os detalhes têm estado de carregamento. A busca distingue termo ausente, erro e resultado vazio. Favoritos distingue store ainda não pronto e lista vazia.

A acessibilidade implementada inclui `aria-label` em busca, tema, carrossel e paginação, `aria-pressed` no favorito, `aria-current` no slide ativo e `aria-hidden` em ícones decorativos. O ESLint aplica `angular.configs.templateAccessibility`. Isso não equivale a uma auditoria de acessibilidade. O `index.html` declara `lang="en"` enquanto a interface está em português, e o indicador de loading não expõe `role="status"`.

## Stack tecnológica

Versões conforme declaradas no `package.json`. A execução dos testes deste ambiente usou o Vitest 5.1.1, compatível com o intervalo `^5.0.0`.

| Tecnologia | Versão | Responsabilidade | Justificativa no projeto |
| --- | --- | --- | --- |
| Angular | `^22.3.0` | Componentes, roteamento, SSR, hidratação e build. Pacotes usados: `core`, `common`, `router`, `platform-browser`, `platform-server`, `ssr`, `compiler`, além de CLI, build e compiler-cli. | A aplicação é o objeto de estudo. Standalone components, signals, `loadComponent` e `@angular/ssr` são a superfície realmente exercitada. `@angular/forms` está instalado, mas nenhum arquivo em `src` importa Forms. |
| TypeScript | `~6.0.2` | Tipagem estática, path aliases e compilação para ES2022. | Separa o contrato do TMDB dos models usados pela UI e permite que o ESLint resolva os aliases. Não substitui validação em runtime. |
| RxJS | `~7.8.0` | Streams de HTTP, combinação da home e máquina de estados da busca. | O `HttpClient` já entrega `Observable`. `forkJoin`, `switchMap`, `catchError` e `AsyncPipe` cobrem os fluxos assíncronos sem um estado global paralelo. |
| Express | `^5.1.0` | Servidor Node, rotas `/api/movies` e encaminhamento das páginas ao Angular. | Mantém o token do TMDB fora do bundle e concentra validação, timeout e parte do mapeamento. |
| Tailwind CSS | `^4.1.12` | Estilização utilitária, responsividade e variante `dark`. PostCSS via `@tailwindcss/postcss` `^4.1.12`. | Não há `tailwind.config.js`. A configuração é CSS-first, em `src/styles.css`, o que combina com a variante de tema baseada em classe. |
| Vitest | `^5.0.0` | Testes unitários e coverage v8, acionado pelo builder `@angular/build:unit-test`. | Integrado ao Angular CLI por `runnerConfig`. O relatório real está na seção de testes. |
| ESLint | `^10.14.0` | Qualidade e fronteiras de import. Complementos: `angular-eslint` `22.8.0`, `typescript-eslint` `8.72.2`, `eslint-plugin-boundaries` `^7.4.5`. | Além das regras recomendadas do Angular, o boundaries torna a direção das dependências executável no `npm run lint`. |
| Lucide | `@lucide/angular` `^1.78.0` | Ícones de busca, favorito, tema, paginação, cartaz ausente e remoção. | Os ícones entram como componentes Angular, sem sprite manual. |
| clsx | `^2.1.1` | Composição condicional de classes. | Usado só por `cn`, junto com `tailwind-merge`. |
| tailwind-merge | `^3.7.1` | Resolve classes Tailwind conflitantes na composição. | Permite que `class` externo sobrescreva padding, cor ou tamanho dos componentes `Button` e `Link`. |
| date-fns | `^4.4.0` | Formata a data de lançamento em `pt-BR`. | O uso está restrito a `MovieMetadata`: `parseISO` e `format` com o locale `ptBR`. |
| jsdom | `^31.0.0` | DOM para os testes de componente. | É a implementação de DOM instalada para o builder de unit test. O `vitest.config.mts` não redefine o environment; ele só declara aliases. |

Node.js e npm estão nos pré-requisitos, não como bibliotecas da aplicação.

## Arquitetura da aplicação

A organização é por camadas e por funcionalidade. Ela aproveita princípios associados ao Feature-Sliced Design: dependência em uma direção, API pública por slice e uma camada shared sem conhecimento do domínio. Não é uma implementação completa de Feature-Sliced Design, Clean Architecture, DDD ou arquitetura hexagonal. Não há camada de widgets, não há portas e adaptadores formais, e as entidades carregam componentes visuais.

```text
src/
├── index.html
├── main.ts
├── main.server.ts
├── server.ts
├── styles.css
├── server/
│   ├── middlewares/error.middleware.ts
│   ├── routes/movies.routes.ts
│   ├── services/tmdb.service.ts
│   └── types/tmdb.types.ts
└── app/
    ├── app.ts
    ├── app.config.ts
    ├── app.config.server.ts
    ├── app.routes.ts
    ├── app.routes.server.ts
    ├── pages/
    │   ├── landing-page/
    │   ├── search/
    │   ├── movie-details/
    │   └── favorites/
    ├── features/
    │   ├── home/
    │   ├── search/
    │   └── details/
    ├── entities/
    │   ├── movie/
    │   └── favorite/
    ├── layout/
    │   ├── header/
    │   └── footer/
    └── shared/
        ├── constants/
        ├── utils/
        └── ui/components/
```

### Responsabilidade de cada camada

| Camada | O que guarda | O que não faz |
| --- | --- | --- |
| `pages` | Composição da rota, leitura de parâmetros e orquestração do dado daquela tela. | Não é reutilizada por outra página. Não contém o design system. |
| `features` | Comportamento de uma capacidade: slider da home, campo de busca, ficha do filme. | Não importa outra feature. Não fala com o TMDB diretamente. |
| `entities` | Conceitos de filme e favorito: service HTTP, models, factories, store e os componentes de cartaz. | Não importa feature, página ou outra entidade. |
| `layout` | Header e footer presentes em todas as rotas. | Não decide o conteúdo da página. |
| `shared` | Primitivos visuais, `cn` e chaves de storage. | Não conhece filme, favorito ou rota de negócio. |
| `app` | Bootstrap, rotas e configuração de browser e servidor. | Não implementa regra de catálogo. |
| `server` | Acesso ao TMDB e contrato HTTP interno. | Fica fora das camadas do ESLint de `src/app`. |

A landing page ilustra a composição. Ela não formata imagem nem conhece o intervalo do slider. Pede os dois catálogos à entidade `movie`, converte a tendência com a factory da feature `home` e entrega os resultados a `HeroSlider` e `MovieRow`.

### O que essa divisão favorece

A leitura abaixo é uma interpretação do desenho, conferida pelas regras do ESLint e pelos imports atuais.

- **Baixo acoplamento.** Uma feature recebe dados por `input` e emite intenção por `output`. `MovieCard` não conhece o store de favoritos; a página de favoritos escuta `(remove)`.
- **Alta coesão.** Tudo que é favorito está em `entities/favorite`. Tudo que é ficha do filme está em `features/details`.
- **Separação de responsabilidades.** Express autentica e valida. Factories normalizam. Componentes renderizam. A página de busca só traduz a URL em stream.
- **Reutilização.** `MovieCard` serve busca, fileira e favoritos. `Button` e `Link` concentram variante e tamanho.
- **Testabilidade.** Factories e o type guard são funções puras. O service HTTP é testado com `HttpTestingController`. O store é testado contra `localStorage`.
- **Independência entre módulos.** `home` não importa `search` nem `details`. `movie` não importa `favorite`. A página é o ponto que junta as duas entidades.
- **Menos ciclos entre camadas.** A política padrão do boundaries é negar. O ciclo que ainda existe está dentro da entidade `movie`: `movie-row.ts` importa `MovieCard` pelo `index.ts` que também reexporta a própria row. Isso não cruza camadas, mas acopla o arquivo interno ao barril.
- **Manutenção e crescimento.** Um novo slice entra como pasta em `features` ou `entities`, ganha `index.ts` e só então pode ser importado pelas camadas superiores. O lint falha se o import furar a borda.

## Governança arquitetural com ESLint

A configuração está em `eslint.config.js`. Arquivos `src/app/**/*.ts` usam `eslint-plugin-boundaries` com `default: 'disallow'`. O resolver de import é o TypeScript do `tsconfig.json`, então aliases e imports relativos passam pela mesma regra.

### Como as camadas são identificadas

| Tipo | Padrão | Leitura |
| --- | --- | --- |
| `entity` | `src/app/entities/*` | Uma entidade por pasta: `movie` e `favorite`. |
| `feature` | `src/app/features/*` | Uma feature por pasta: `home`, `search` e `details`. |
| `page` | `src/app/pages/*` | Uma página por pasta. |
| `layout` | `src/app/layout` | Header e footer como um único elemento. |
| `shared` | `src/app/shared` | Um único elemento. |
| `app` | `src/app` | Arquivos de composição na raiz de `src/app`. |

Arquivos do mesmo elemento podem se importar. Essa permissão não está escrita nas policies; é o comportamento do plugin para arquivos que não cruzam elemento. A afirmação é, portanto, uma leitura do modelo do `eslint-plugin-boundaries`, não uma regra extra do repositório.

`src/server` não entra nesse mapa. A fronteira do Express não é validada por esse plugin.

### Matriz de dependências

Células descrevem o que a policy permite de um elemento para outro. "Interno" significa arquivos do mesmo elemento capturado.

| De \ Para | app | layout | page | feature | entity | shared |
| --- | --- | --- | --- | --- | --- | --- |
| app | interno | qualquer arquivo | qualquer arquivo | só `index.ts` | só `index.ts` | qualquer arquivo |
| layout | não | interno | não | só `index.ts` | só `index.ts` | qualquer arquivo |
| page | não | não | interno à própria página | só `index.ts` | só `index.ts` | qualquer arquivo |
| feature | não | não | não | interno à própria feature | só `index.ts` | qualquer arquivo |
| entity | não | não | não | não | interno à própria entidade | qualquer arquivo |
| shared | não | não | não | não | não | interno |

Consequências diretas:

- página não importa página, nem layout;
- feature não importa feature, nem pelo `index.ts` da outra;
- entidade não importa entidade;
- shared não sobe para nenhuma camada de produto.

### APIs públicas

O `index.ts` é a superfície importável de entidades e features. O lint exige `fileInternalPath: 'index.ts'` nesses destinos. Layout, página e shared não têm essa restrição: quem pode depender deles pode apontar para qualquer arquivo interno.

Barril existente hoje:

| Módulo | Exporta |
| --- | --- |
| `entities/movie/index.ts` | models, DTOs, `MoviesService`, `createMovieRowItems`, `MovieCard`, `MovieRow` |
| `entities/favorite/index.ts` | `FavoriteMovie`, `FavoritesStore`, `toFavoriteMovie` |
| `features/home/index.ts` | `createTrendingSlides`, `HeroSlider`, model e constantes do slider |
| `features/search/index.ts` | `SearchState` e `InputSearch` |
| `features/details/index.ts` | somente `InfoSection` |
| `layout/index.ts` | `Header` e `Footer` |
| `shared/ui/components/index.ts` | `Link`, `Button`, `Loading`, `Logo`, `Pagination` |

`isFavoriteMovie` fica de fora do barril de favoritos. Os subcomponentes da ficha também ficam de fora. Isso é encapsulamento por convenção reforçada no caso das features: outra feature não consegue importá-los, e uma página só alcança o que o `index.ts` reexporta.

### Imports públicos e relativos

Fora do elemento, o import esperado é o barril:

```ts
import { MoviesService, MovieRow } from '@entities/movie';
import { createTrendingSlides, HeroSlider } from '@features/home';
import { FavoritesStore, toFavoriteMovie } from '@entities/favorite';
import { Footer, Header } from '@/layout';
```

Dentro do elemento, o padrão predominante é o caminho relativo. `InfoSection` importa `./components/movie-header/movie-header`. Esse import não cruza feature.

O ESLint não obriga o uso de alias, nem obriga shared e layout a passarem pelo barril. Há exceções reais:

- `movie-row.ts` importa `MovieCard` de `@entities/movie`, o barril da própria entidade;
- o mesmo arquivo importa o tipo `Movie` por `@/entities/movie/models/movie.model`;
- `hero-slider.ts` importa o link por `@/shared/ui/components/link/link`, enquanto outras telas usam `@shared/ui/components`.

Esses imports são válidos para a regra atual. Os dois primeiros permanecem no elemento `movie`. O terceiro aponta para `shared`, que pode ser importado em qualquer arquivo.

### Aliases

`tsconfig.json` e `vitest.config.mts` declaram os mesmos prefixos:

| Alias | Destino |
| --- | --- |
| `@/*` | `src/app/*` |
| `@shared/*` | `src/app/shared/*` |
| `@components/*` | `src/app/shared/ui/components/*` |
| `@constants/*` | `src/app/shared/constants/*` |
| `@entities/*` | `src/app/entities/*` |
| `@features/*` | `src/app/features/*` |
| `@layout/*` | `src/app/layout/*` |

O alias organiza o specifier e faz o teste resolver o mesmo caminho que a aplicação. Quem impede o acoplamento indevido é a policy do boundaries, não o path mapping. Um alias para arquivo interno de outra entidade continua proibido.

### Exemplos

Permitidos, e usados no código:

```ts
import { InputSearch } from '@features/search';
import { FavoritesStore } from '@entities/favorite';
import { Link, Logo } from '@shared/ui/components';
import { STORAGE_KEYS } from '@constants/storage';
```

Proibidos pela policy, conforme a origem:

```ts
// de features/home ou de pages: fura a API pública de movie
import { MoviesService } from '@entities/movie/services/movies.service';

// de features/home: feature não importa outra feature
import { InputSearch } from '@features/search';

// de entities/movie: entidade não importa outra entidade
import { FavoritesStore } from '@entities/favorite';

// de pages/favorites: página não importa página
import { SearchPage } from '../search/search.page';
```

Os mesmos specifiers de `InputSearch` e `FavoritesStore` são válidos no header, porque `layout` pode importar o `index.ts` de feature e de entidade. O que a regra olha é a origem, não o texto do import isolado.

### Convenção e restrição

| Prática | Validada pelo ESLint? |
| --- | --- |
| Entidade e feature externas só pelo `index.ts` | Sim |
| Página, layout e app não importam implementação interna de entidade ou feature | Sim |
| Shared não importa produto | Sim |
| Entidades isoladas entre si | Sim |
| Features isoladas entre si | Sim |
| Layout e shared só pelo barril | Não. Qualquer arquivo desses elementos é aceito |
| Preferir alias a caminho relativo | Não |
| Servidor Express seguir as mesmas camadas | Não. `src/server` está fora do seletor |

Outras regras do mesmo arquivo exigem seletor de componente com prefixo `app`, em `kebab-case` para elemento e `camelCase` para atributo. `Button` usa o seletor de atributo `button[appButton]`. Templates passam pelas regras recomendadas e de acessibilidade do `angular-eslint`.

## Decisões arquiteturais

### 1. Camadas por funcionalidade

**Contexto.** O catálogo tem dados de filme, estado de favorito, três capacidades de interface e quatro rotas.

**Decisão.** Páginas compõem. Features encapsulam uma capacidade. Entidades concentram o conceito. Shared guarda o que não tem domínio.

**Motivação.** O histórico do repositório mostra a mudança de uma estrutura anterior de domínio para `entities`, `features` e `layout`. A configuração atual do boundaries é o contrato dessa mudança.

**Benefícios.** O lugar de um arquivo novo é previsível. A ficha do filme pode crescer sem a home importar seus subcomponentes, porque `features/details` só exporta `InfoSection`.

**Trade-off.** `MovieCard` e `MovieRow` moram na entidade, então a entidade deixou de ser só modelo e service. Isso foge de um FSD estrito e acopla apresentação ao conceito de filme. Também não existe uma camada de widgets para um bloco visual que usa várias entidades.

### 2. Standalone components

**Contexto.** Angular 22 trata componentes standalone como modelo padrão. O repositório não tem `NgModule`.

**Decisão.** Cada componente declara `imports` no decorator. A aplicação sobe com `bootstrapApplication` em `main.ts` e `main.server.ts`.

**Motivação.** O grafo de dependência fica no próprio componente. `loadComponent` consegue carregar uma página sem um módulo intermediário.

**Benefícios.** A landing page importa explicitamente `HeroSlider`, `MovieRow` e `Loading`. O teste de `App` remove `Header` e `Footer` e coloca stubs no lugar.

**Trade-off.** Não há um módulo para agrupar providers de uma área. Providers globais estão em `app.config.ts`, e hoje esse arquivo não registra o `HttpClient`. O ponto está detalhado nas limitações.

### 3. Signals para estado local e de favoritos

**Contexto.** Favoritos, tema, slide ativo e janela do carrossel são estado síncrono de interface.

**Decisão.** `signal`, `computed` e `linkedSignal` guardam esse estado. Não há NgRx, SignalStore ou biblioteca equivalente no `package.json`.

**Motivação.** O estado cabe em um service raiz e em signals de componente. Um store externo acrescentaria dependência sem um fluxo que ele resolva melhor do que o código atual.

**Benefícios.** `count` e `isEmpty` derivam de `movies`. A janela visível deriva de `movies` e de `startIndex`. Não existe uma segunda lista para manter sincronizada.

**Trade-off.** Tema não está em um store. Vive no `Header`. Outra tela que precise do tema teria de ler o DOM ou duplicar a regra. O catálogo remoto continua em Observables, então a aplicação tem dois modelos mentais de estado.

### 4. RxJS para HTTP e fluxos assíncronos

**Contexto.** As listagens dependem de request, cancelamento lógico quando a URL muda e estados intermediários.

**Decisão.** `MoviesService` devolve `Observable`. A home usa `forkJoin`. A busca usa `switchMap` a partir de `queryParamMap`. Os templates assinam com `AsyncPipe`.

**Motivação.** É o contrato nativo do `HttpClient`. A busca precisa descartar o termo anterior quando a query muda; `switchMap` faz isso. Signals não foram usados para representar essas respostas.

**Benefícios.** O estado da busca é uma união discriminada: `idle`, `loading`, `success` e `error`. A página não guarda uma cópia mutável do resultado.

**Trade-off.** Home e detalhes não traduzem erro para um estado de tela. Se uma das chamadas da home falha, o `forkJoin` inteiro falha e o template permanece no ramo de loading.

### 5. Factories para transformar dados

**Contexto.** O TMDB entrega `poster_path` e `backdrop_path`. A UI de cartaz espera `posterUrl`. O favorito precisa de um recorte ainda menor.

**Decisão.** `createMovieRowItems`, `createTrendingSlides` e `toFavoriteMovie` são funções puras de mapeamento.

**Motivação.** O componente não concatena URL de imagem. O teste da factory não sobe TestBed.

**Benefícios.** Tamanhos de imagem ficam explícitos: `w1280` no backdrop do slider, `w342` na fileira derivada da tendência, `w500` no favorito. O servidor usa `w500` em "agora no cinema" e na busca.

**Trade-off.** A normalização não é única. Tendência chega crua ao cliente e é mapeada na factory. Now playing e busca já chegam como `Movie`. Detalhes continuam no formato do TMDB. Três estilos coexistem.

### 6. DTOs, models e componentes

**Contexto.** Lista, busca e detalhe não têm o mesmo payload.

**Decisão.** `TrendingMoviesResponse` e `SearchMoviesResponse` descrevem o que o service observa. `Movie`, `TrendingMovie` e `MovieDetails` descrevem o que a UI consome. Componentes recebem esses tipos por `input`, não o JSON bruto, exceto a ficha, que recebe `MovieDetails` quase no formato externo.

**Motivação.** A busca precisa de `page`, `totalPages` e `totalResults`. A fileira precisa de `id`, `title` e `posterUrl`. Misturar os dois no mesmo tipo esconderia campos opcionais sem dono.

**Benefícios.** `MovieCard` aceita `Pick<Movie, 'id' | 'title' | 'posterUrl'>`, então também renderiza um `FavoriteMovie` com o mesmo formato.

**Trade-off.** `MovieDetails` espelha o payload externo, inclusive `watch/providers` e `release_dates`. A fronteira de anticorrupção é parcial: existe para cartaz e favorito, não para a ficha.

### 7. APIs públicas por `index.ts`

**Contexto.** Imports profundos acoplam o consumidor ao caminho interno.

**Decisão.** Entidades e features expõem um barril. O boundaries recusa outro arquivo quando o import vem de fora do elemento.

**Motivação.** `features/details/index.ts` exporta só `InfoSection`. A página de detalhes não escolhe subcomponentes.

**Benefícios.** Mover `movie-header` dentro da feature não altera a página, desde que o barril permaneça.

**Trade-off.** O barril de `movie` reexporta service, tipos e componentes. Quem importa o tipo também carrega o módulo do barril no grafo do TypeScript. E `movie-row.ts` importa o próprio barril, fechando um ciclo interno.

### 8. ESLint como controle de dependência

**Contexto.** Convenção de pasta não impede `features/home` de importar `features/details`.

**Decisão.** `boundaries/dependencies` com padrão de negação e policies explícitas. O comando é `npm run lint`, apontando para `src/**/*.ts` e `src/**/*.html`.

**Motivação.** A regra quebra o build de qualidade no import errado, sem esperar code review.

**Benefícios.** A matriz da seção anterior é executável. `npm run lint` passou nesta análise.

**Trade-off.** A regra não vê `src/server`. Também não distingue import de tipo e import de valor. Um `import type` profundo de outra entidade continua sendo dependência proibida.

### 9. TMDB atrás do Express

**Contexto.** O TMDB exige um token de leitura. Colocar esse token no browser o publica no bundle.

**Decisão.** O Angular chama apenas `/api/movies`. `tmdbFetch` lê `TMDB_READ_ACCESS_TOKEN`, envia `Authorization: Bearer` e fixa `language=pt-BR`.

**Motivação.** O segredo fica no processo Node. O cliente permanece estável se o cabeçalho ou o idioma mudarem.

**Benefícios.** Timeout, 404, 502 e 504 são traduzidos para `{ message }` antes de chegar ao Angular. Busca e id são validados no servidor.

**Trade-off.** A camada não é um BFF completo. Não agrega usuários, não cacheia e não uniformiza todos os payloads. Tendência e detalhe ainda devolvem o corpo do TMDB. Também não há `provideHttpClient()` no `app.config.ts`, então o service que consome essa API não tem o provider registrado no bootstrap da aplicação.

### 10. Lazy loading das páginas secundárias

**Contexto.** A home é a rota de entrada. Busca, detalhes e favoritos não são necessários para o primeiro chunk.

**Decisão.** `''` importa `LandingPage` de forma estática. As outras três rotas usam `loadComponent`.

**Motivação.** O bundle de desenvolvimento mostra chunks separados `search-page`, `movie-details-page` e `favorites-page`. Os testes de rota conferem que a home não tem `loadComponent` e que as demais resolvem a classe esperada.

**Benefícios.** O chunk inicial não inclui a ficha do filme, que é a página mais pesada.

**Trade-off.** A home continua no bundle inicial, junto com `HeroSlider` e `MovieRow`, porque esses símbolos são importados pela página eager. Não há preloading strategy configurada.

### 11. Favoritos em localStorage

**Contexto.** Não há autenticação nem API de usuário.

**Decisão.** `FavoritesStore` persiste JSON na chave `favorites`. A leitura ocorre em `afterNextRender`.

**Motivação.** `localStorage` não existe no servidor. Adiar a leitura evita exceção no SSR e evita markup de favoritos diferente entre servidor e cliente na primeira pintura.

**Benefícios.** A lista sobrevive ao reload naquele navegador. Itens inválidos são filtrados. Falha de leitura ou escrita liga `hasStorageError` sem descartar o estado em memória no caso de falha de escrita.

**Trade-off.** O favorito não acompanha outro dispositivo. A flag `hasStorageError` não aparece na interface. Enquanto `isReady` é falso, `add`, `remove`, `toggle` e `clear` não alteram a lista.

### 12. Tailwind e componentes compartilhados

**Contexto.** Botões e links repetem cor, raio, tamanho e estado desabilitado.

**Decisão.** `Button` e `Link` concentram variantes `primary`, `secondary` e `outline`, tamanhos `sm`, `md` e `lg`, e aceitam classes externas via `cn`. O restante da UI usa utilitários direto no template.

**Motivação.** Tailwind 4 já está no projeto. Um segundo sistema de CSS não teria o que resolver além do que `cn` já resolve nos dois primitivos.

**Benefícios.** O campo de busca reutiliza `button[appButton]` e só ajusta o raio esquerdo. O link "Ver detalhes" reutiliza `app-link`.

**Trade-off.** A maioria dos componentes de feature não usa esses primitivos. Há estilos de botão repetidos no carrossel da fileira. `Link` e `Button` duplicam os mapas de classe entre si.

### 13. Vitest e TestBed

**Contexto.** O projeto precisava testar função pura, componente, service HTTP, store e a configuração de rotas.

**Decisão.** O builder `@angular/build:unit-test` roda Vitest. Componentes e services usam `TestBed`. Funções puras não usam.

**Motivação.** TestBed entrega injeção, fixtures e override de imports. Uma factory não precisa disso.

**Benefícios.** HTTP é assertado com `expectOne` e `flush`, sem rede. `httpTesting.verify()` garante que não sobrou request. O teste de `App` é shallow: substitui header e footer por stubs.

**Trade-off.** O coverage configurado olha só `src/app/**/*.ts`. Express, middlewares e `server.ts` ficam de fora. Não há suíte E2E.

### 14. SSR, prerender e hidratação

**Contexto.** O `angular.json` usa `outputMode: "server"` e aponta `src/server.ts` como entrada SSR.

**Decisão.** `provideClientHydration()` no browser. `provideServerRendering(withRoutes(serverRoutes))` no servidor. A única server route é `**` com `RenderMode.Prerender`.

**Motivação.** Prerender gera HTML estático no build para rotas sem parâmetro. Hidratação reaproveita esse HTML no cliente em vez de recriar a árvore do zero.

**Benefícios.** Home, favoritos e busca são rotas estáticas e podem ser prerenderizadas. APIs de browser ficam atrás de `afterNextRender`.

**Trade-off.** `filmes/:id/detalhes` tem parâmetro e a server route não define `getPrerenderParams`. No `@angular/ssr` desta versão, a extração de rotas prerender trata isso como erro. A configuração também não escolhe `RenderMode.Server` para o detalhe. Hidratação está no modo padrão: sem `withEventReplay` e sem `withHttpTransferCache`.

## Angular moderno e gerenciamento de estado

Não há `NgModule`. Os componentes declaram dependências no decorator e a aplicação sobe por `bootstrapApplication`.

### Recursos usados

| Recurso | Onde aparece | Papel |
| --- | --- | --- |
| `signal` | `FavoritesStore`, `Header`, `HeroSlider` | Estado gravável. |
| `computed` | store, carrosséis, ficha, paginação, `Button`, `Link` | Valor derivado, sem campo redundante. |
| `linkedSignal` | `MovieRow.startIndex` | Índice do carrossel religado à lista de filmes. |
| `input` e `input.required` | cartaz, fileira, slider, ficha, paginação | Contrato do componente. |
| `output` | `MovieCard.remove`, `Pagination.pageChange` | Evento para o dono do estado. |
| `inject` | páginas, header, store consumers, `MoviesService` | Dependência sem construtor só para DI. |
| `afterNextRender` | store, header, slider | Código que exige browser. |
| `effect` | `HeroSlider` | Autoplay com limpeza do timeout. |
| `@if`, `@for`, `@switch` | templates de página, fileira, busca e ficha | Fluxo sem diretivas estruturais antigas. |
| `host` | `Button`, `Link`, trailer, elenco e gêneros | Classe ou `hidden` no host. |
| `ng-content` | `Button` e `Link` | Projeção do rótulo e do ícone. |

`linkedSignal` está só na fileira. O slider não o usa: ele guarda `selectedSlideIndex` e deriva o índice ativo com `computed`.

### FavoritesStore

O estado privado é um signal de `readonly FavoriteMovie[]`. O público de leitura é `movies`, `isReady` e `hasStorageError`, todos `asReadonly()`. `count` e `isEmpty` são computados. Não há setter público da lista.

```ts
readonly movies = this.favoriteMoviesState.asReadonly();
readonly count = computed(() => this.movies().length);
readonly isEmpty = computed(() => this.count() === 0);
```

`add` retorna imediatamente se o store não está pronto ou se `isFavorite` já encontra o id. `toggle` decide entre `remove` e `add`. `isFavorite` percorre a lista; não existe um índice paralelo.

A inicialização:

```ts
constructor() {
  afterNextRender(() => {
    this.loadFavorites();
  });
}
```

Antes disso, `isReady` é falso e as mutações são ignoradas. `loadFavorites` lê `STORAGE_KEYS.FAVORITES`. JSON inválido cai no `catch` e liga o erro. Valor que não é array é ignorado, sem erro. Array é filtrado por `isFavoriteMovie`, então um item sem `id` numérico, sem `title` string ou com `posterUrl` que não seja string nem `null` sai da lista e não liga erro.

`updateAndPersistMovies` atualiza o signal e depois grava. Se `setItem` lança, o estado em memória permanece e `hasStorageError` fica verdadeiro. Uma gravação seguinte bem-sucedida desliga a flag. Os testes do store cobrem JSON inválido, falha de `getItem`, falha de `setItem` e a limpeza do erro.

### Carrossel e linkedSignal

```ts
private readonly startIndex = linkedSignal({
  source: this.movies,
  computation: () => INITIAL_START_INDEX,
});
```

Quando o `input` `movies` muda, o índice volta a zero. Sem isso, uma lista nova herdaria a janela da lista anterior. A navegação continua livre entre mudanças de fonte, porque `move` atualiza o próprio linked signal.

### Inputs e outputs

`MovieCard` não injeta router de favoritos nem o store. Recebe o filme e, se `removable` for verdadeiro, emite o id. A página de favoritos é quem chama `store.remove`. `Pagination` emite o próximo número; `SearchPage.changePage` escreve na URL. A ficha recebe o filme por `input.required` e distribui recortes aos filhos. O filho não busca o detalhe de novo.

Esse desenho é suficiente para o estado atual. Favorito é o único estado compartilhado entre rotas, e um service `providedIn: 'root'` já o distribui. Catálogo é estado remoto efêmero, recriado a cada navegação. Um gerenciador externo não tem, hoje, um problema de concorrência, de undo ou de cache normalizado para resolver.

## SSR e estratégias de renderização

Quatro modos distintos convivem na configuração. Eles não são a mesma coisa.

| Modo | No Cineclube |
| --- | --- |
| CSR | O browser executa o bundle, assume a página na hidratação e passa a navegar no roteador cliente. Rotas lazy carregam o chunk só nessa navegação. |
| SSR | HTML produzido no servidor a cada request. `RenderMode.Server` existe no framework e não é o modo configurado nas server routes. |
| Prerender | HTML produzido no build e servido depois. É o `RenderMode.Prerender` de `app.routes.server.ts`. |
| Hidratação | `provideClientHydration()` reutiliza o DOM já entregue. Não está combinada com event replay nem com transfer cache de HTTP. |

### Bootstrap

`main.ts` sobe `App` com `appConfig`: error listeners globais, roteador e hidratação.

`main.server.ts` sobe a mesma aplicação com `config`, que faz `mergeApplicationConfig(appConfig, serverConfig)`. O config de servidor adiciona `provideServerRendering(withRoutes(serverRoutes))`. Os testes de `app.config.server` verificam que os providers do browser permanecem no início da lista.

`angular.json` define o builder `@angular/build:application` com:

- `browser`: `src/main.ts`
- `server`: `src/main.server.ts`
- `ssr.entry`: `src/server.ts`
- `outputMode`: `server`

### Express

`src/server.ts` cria o Express, desliga `x-powered-by` e monta as rotas nesta ordem:

1. `/api/movies` no `moviesRouter`;
2. qualquer outro `/api` responde 404 JSON;
3. arquivos de `dist/cineclube/browser` com `maxAge` de um ano, sem `index` automático e sem redirect;
4. `AngularNodeAppEngine.handle` para as páginas;
5. `errorMiddleware`.

O processo escuta quando o arquivo é o módulo principal ou quando `pm_id` existe. A porta é `PORT` ou 4000. O script npm que sobe esse artefato é `serve:ssr:cineclube`.

Em desenvolvimento, `npm start` usa o dev server do Angular CLI. A porta padrão, também registrada em `.vscode/launch.json`, é `http://localhost:4200/`. O `angular.json` não redefine porta.

### Server routes e o parâmetro de detalhe

```ts
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
```

Isso não significa que toda página é renderizada de novo no servidor a cada request. Significa que a estratégia configurada é prerender.

Rotas sem parâmetro, `/`, `/favoritos` e `/busca`, podem ser geradas no build. A rota `filmes/:id/detalhes` não tem lista de ids. No código de `@angular/ssr` 22 usado pelo projeto, uma rota com parâmetro em modo prerender sem `getPrerenderParams` produz o erro de que a função está ausente. A configuração não define fallback `PrerenderFallback.Server` nem muda essa rota para `RenderMode.Server`.

Não executei `npm run build` nesta análise. A limitação está na configuração e na regra do pacote instalado, não em um log de build coletado aqui.

### Browser só depois da renderização

`localStorage`, `matchMedia` e o timer do slider estão em `afterNextRender`. Isso evita acesso a API de browser no processo Node e reduz divergência de hidratação no tema e nos favoritos. O primeiro HTML de favoritos sai vazio e pronto falso; a lista aparece depois da leitura local.

### Lazy loading

O prerender não elimina o lazy loading. A home entra no chunk inicial porque o import é estático. Busca, favoritos e detalhes continuam em `loadComponent`. Na navegação cliente, o roteador baixa o chunk da página. No log do dev server, esses chunks aparecem separados do `main.js`.

## Navegação e rotas

Não há rota curinga de página não encontrada. Uma URL desconhecida mantém header e footer e deixa o outlet vazio.

| Caminho | Página | Finalidade | Carregamento | Renderização configurada |
| --- | --- | --- | --- | --- |
| `''` | `LandingPage` | Slider, em alta e em cartaz | Eager, no bundle inicial | Prerender, pela rota `**` |
| `filmes/:id/detalhes` | `MovieDetailsPage` | Ficha do filme | `loadComponent` | Prerender sem `getPrerenderParams`; o build dessa rota parametrizada não está resolvido |
| `favoritos` | `FavoritesPage` | Lista local de favoritos | `loadComponent` | Prerender |
| `busca` | `SearchPage` | Resultado paginado | `loadComponent` | Prerender do shell; o resultado depende dos query params no cliente |

O parâmetro de caminho é só `id` em `filmes/:id/detalhes`. A página faz `Number(params.get('id'))` e não valida o número antes do request. A validação `^[1-9]\d*$` está no Express. Id inválido no servidor responde 400.

A busca usa query params, não parâmetro de rota:

- `query`: termo, com `trim` no cliente e no servidor;
- `page`: página pedida. Ausente vira 1. Fora de 1 a 500 no cliente também vira 1. No servidor, página inválida responde 400.

`changePage` navega para a mesma rota com `queryParamsHandling: 'merge'`.

## Integração com o TMDB e camada server-side

O browser não chama `api.themoviedb.org`. O fluxo é:

```mermaid
sequenceDiagram
  participant Browser
  participant Angular as Angular (MoviesService)
  participant Express as Express (/api/movies)
  participant TMDB as TMDB API

  Browser->>Angular: Navegação ou busca
  Angular->>Express: GET /api/movies/...
  Express->>Express: Valida parâmetros e lê o token
  Express->>TMDB: GET /3/... com Bearer e language=pt-BR
  TMDB-->>Express: JSON
  Express->>Express: Mapeia, quando a rota faz isso
  Express-->>Angular: JSON interno ou erro { message }
  Angular-->>Browser: Template atualizado
```

A responsabilidade real é de uma camada de integração na frente do TMDB. Ela protege o token, fixa idioma, aplica timeout e adapta parte das respostas. Chamar isso apenas de proxy esconde a validação e o mapeamento. Chamar de BFF exagera: não há composição de sessão, usuário ou múltiplos backends.

### Endpoints internos

Base: `/api/movies`. Método de todos: `GET`.

| Caminho | Parâmetros | Upstream | Resposta |
| --- | --- | --- | --- |
| `/trending` | nenhum | `/trending/movie/week` | Corpo do TMDB, incluindo `results` com `poster_path` e `backdrop_path` |
| `/now-playing` | nenhum | `/movie/now_playing` com `region=BR` e `page=1` | `{ results: Movie[] }`, poster em `w500` ou `null` |
| `/search` | `query` obrigatório; `page` opcional, padrão 1, inteiro de 1 a 500 | `/search/movie` com `include_adult=false` | `{ page, totalPages, totalResults, results }`. `totalPages` é no máximo 500 |
| `/:id` | id numérico sem zero à esquerda | `/movie/:id` com credits, videos, images, recommendations, similar, watch providers e release dates | Corpo do TMDB, sem mapper |

`/api` fora dessa rota responde `404` e `{ message: 'Endpoint não encontrado.' }`.

Query ausente na busca responde 400, "Informe um termo para realizar a busca.". Página inválida responde 400, "Página inválida.". Id inválido responde 400, "ID do filme inválido.".

### Token, ambiente, erro e timeout

`tmdbFetch` exige `TMDB_READ_ACCESS_TOKEN`. Sem a variável, responde 500 com a mensagem de integração não configurada. O header é `Authorization: Bearer <token>` e `Accept: application/json`. O timeout é 5 segundos, via `AbortSignal.timeout`.

| Situação | Status interno |
| --- | --- |
| TMDB 404 | 404, "Recurso não encontrado." |
| Outro status não ok | 502, "Falha ao consultar o TMDB." |
| Timeout | 504, "Tempo limite da requisição excedido." |
| Falha de rede ou erro inesperado na chamada | 502, "Falha na comunicação com o TMDB." |
| Erro não classificado no Express | 500, "Erro interno do servidor." |

O middleware só escreve a resposta se os headers ainda não foram enviados. Erros do TMDB são logados no servidor com o prefixo `[TMDB]`. O cliente recebe a mensagem, não o token e não o corpo bruto de erro do TMDB.

O token precisa ficar no servidor porque o bundle de browser é público. Qualquer constante enviada ao `main.ts` pode ser lida no código baixado. O processo Express lê `process.env` em runtime e não coloca o valor em arquivo de `src/app`.

## Models, DTOs e factories

TypeScript confere os tipos em compilação. Um `as MovieDetails` ou um JSON parseado não prova o formato em runtime. O type guard existe justamente nessa diferença.

### Contratos

`TrendingMovie` conserva os nomes do TMDB usados pelo slider e pela factory. `Movie` é o contrato interno de cartaz: `id`, `title`, `posterUrl`. `SearchMoviesResponse` é o DTO da busca já renomeado pelo servidor (`totalPages`, `totalResults`). `MovieDetails` descreve o detalhe amplo, ainda com snake case.

`FavoriteMovie` é um recorte readonly. `FavoriteMovieSource` é a entrada da factory: `id`, `title`, `poster_path`.

### Factories

`createMovieRowItems` projeta a tendência no contrato de cartaz e monta a URL `w342`, ou `null` quando não há poster.

`createTrendingSlides` filtra backdrop, limita a cinco itens e monta a URL `w1280`. O resultado é `HeroSlide`, tipo da feature home, não da entidade.

`toFavoriteMovie` produz `{ id, title, posterUrl }` com imagem `w500`. `MovieHeader` chama essa função na hora do toggle, em vez de o componente de detalhe conhecer a chave do storage.

### Type guard

```ts
export function isFavoriteMovie(value: unknown): value is FavoriteMovie {
  if (!value || typeof value !== 'object') return false;

  const movie = value as Record<string, unknown>;

  return (
    typeof movie['id'] === 'number' &&
    typeof movie['title'] === 'string' &&
    (typeof movie['posterUrl'] === 'string' || movie['posterUrl'] === null)
  );
}
```

O predicado `value is FavoriteMovie` estreita o tipo depois da checagem. Isso é validação de estrutura em execução. A interface `FavoriteMovie` sozinha não roda no browser e não rejeita JSON antigo ou adulterado.

O ganho prático é localizar a regra de URL e de formato fora do template, tipar o que cada camada pode assumir e testar o mapeamento com entrada e saída, sem TestBed.

## Componentes compartilhados e estilização

### Primitivos

| Componente | Seletor | Variação |
| --- | --- | --- |
| `Button` | `button[appButton]` | `primary`, `secondary`, `outline`; `sm`, `md`, `lg`; `disabled` |
| `Link` | `app-link` | as mesmas, mais `underline` |
| `Logo` | `app-logo` | classe extra por `className` |
| `Loading` | `app-loading` | spinner em tela cheia |
| `Pagination` | `app-pagination` | página atual, total, anterior e próxima |
| `MovieCard` | `app-movie-card` | poster ou ícone de filme; modo `removable` |
| `MovieRow` | `app-movie-row` | título, janela de até cinco itens, navegação circular |

`MovieCard` e `MovieRow` estão na entidade `movie`, não em `shared`. Entram nesta seção porque são os blocos reutilizados por home, busca e favoritos.

### Classes, host e projeção

`cn` junta `clsx` e `tailwind-merge`:

```ts
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```

`Button` calcula a classe do host com base, variante, tamanho e `class` externo. O binding fica no host, não num wrapper extra. O conteúdo, texto ou ícone, entra por `ng-content`. `Link` repete o mesmo desenho e ainda recebe `routerLink` de quem o usa, como no slider e no estado vazio de favoritos.

Trailer, gêneros e elenco usam host binding para `hidden` quando não há dado, em vez de empurrar essa condição só para o pai.

### Responsividade, tema e acessibilidade

As grades usam `grid-cols-2` e sobem em `sm`, `lg` e `xl`. O header troca de duas linhas no mobile para três colunas no `md`. O slider usa `text-4xl` e `md:text-7xl`.

O tema escuro é a classe `dark` no elemento raiz, não `prefers-color-scheme` direto no CSS. As telas internas declaram pares `bg-zinc-50` / `dark:bg-zinc-950`. A ficha do filme permanece sobre o backdrop escuro.

Acessibilidade nesses componentes: rótulos nos botões de ícone, `aria-pressed` no favorito, `nav` com `aria-label="Paginação"`, grupo de controles no slider e `alt` em elenco e provedores. O poster do cartaz usa `alt=""`. O título do filme está no texto do card. O poster da ficha usa o título do filme.

Juntos, `Button` e `Link` evitam repetir a escala de tamanho e a cor de ação. O limite é o alcance: carrossel, header e vários links da ficha ainda estilizam o elemento no próprio template.

## Qualidade de código e testes

O runner é Vitest, pelo builder `@angular/build:unit-test`. `angular.json` aponta `runnerConfig` para `vitest.config.mts`. A execução confirma a leitura desse arquivo. Os aliases do Vitest repetem os paths do TypeScript, para que `@entities/movie` funcione no spec sem configuração duplicada divergente.

`npm run test:coverage` nesta análise:

| Métrica | Resultado |
| --- | --- |
| Arquivos de teste | 36 passaram |
| Testes | 425 passaram |
| Statements | 99,27% (412/415) |
| Branches | 96,39% (348/361) |
| Functions | 100% (120/120) |
| Lines | 100% (270/270) |

O include é `src/app/**/*.ts`. Specs, testes e `.d.ts` estão no exclude. O relatório textual apontou folga de statements ou branches em `app.ts`, `header.ts`, `search.page.ts` e `movie-production.ts`. O servidor Express não entra nessa conta.

Reporters configurados: `text`, `html` e `lcov`. O HTML sai em `coverage/`, diretório ignorado pelo Git.

### O que cada tipo de teste cobre

| Tipo | Exemplos | Como roda |
| --- | --- | --- |
| Função pura | `cn`, `createMovieRowItems`, `createTrendingSlides`, `toFavoriteMovie` | Vitest direto, sem TestBed |
| Type guard | `isFavoriteMovie` | Valores válidos, tipos errados e campos ausentes |
| Factory de componente com TestBed | fileira, slider, ficha, paginação, botão, link | Fixture, clique e texto renderizado |
| Service | `MoviesService` | `provideHttpClient`, `provideHttpClientTesting`, `HttpTestingController` |
| Store | `FavoritesStore` | `localStorage` real do jsdom e spies de `getItem` e `setItem` |
| Página | home, busca, detalhes, favoritos | Comportamento observável: loading, vazio, erro, lista |
| Rota e config | `app.routes`, `app.routes.server`, `app.config` | Eager contra lazy, `RenderMode.Prerender`, providers |
| Shallow | `App`, `SearchPage` | Stubs de header, footer e `MovieCard` |

Função pura não usa TestBed porque não tem template, injeção nem ciclo de vida. Chamar a função e comparar o retorno isola a transformação.

Os testes HTTP não sobem o Express nem o TMDB. `expectOne` confere método e URL, `flush` devolve um corpo controlado e `verify` falha se a expectativa não foi consumida. Erro HTTP é assertado à parte, com `flush` de status de erro, no service de filmes.

Busca também espia `Router.navigate` para a troca de página, sem navegar de verdade para outra instância. O store espia `Storage.prototype` para simular quota e storage indisponível. O teste então confere que a lista em memória sobrevive à falha de escrita.

### Como ler o coverage

- **Statements:** porcentagem de instruções executadas. 412 de 415 no `src/app` incluído.
- **Branches:** decisões cobertas, como `if` e ternários. É a métrica mais baixa, 96,39%.
- **Functions:** funções invocadas ao menos uma vez. 100% nesta execução.
- **Lines:** linhas com alguma instrução executada. 100% nesta execução.

Coverage alto no `src/app` não mede o Express, não substitui teste de ponta a ponta e não prova acessibilidade.

Prettier está em `.prettierrc` (`printWidth` 100, aspas simples, parser Angular para HTML) e como devDependency. O `package.json` não define script de formatação.

O TypeScript do projeto liga `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `strictInjectionParameters` e `strictInputAccessModifiers`. O `tsconfig.json` não declara `"strict": true`.

## Pré-requisitos

| Requisito | Versão | Origem |
| --- | --- | --- |
| Node.js | `>=24.15.0` | `package.json` `engines` e `.nvmrc` (`24.15.0`) |
| npm | `>=11.12.1` | `engines` e `packageManager` |
| Conta no TMDB | — | Necessária para emitir o token de leitura da API |
| Read Access Token do TMDB | — | Variável `TMDB_READ_ACCESS_TOKEN` |

`.npmrc` define `engine-strict=true`. npm recusa instalar com Node ou npm abaixo do `engines`.

Não há arquivo `.env.example` no repositório. O formato esperado está na seção de variáveis, a partir dos nomes lidos pelo servidor.

## Instalação e execução

```bash
git clone https://github.com/ViniciusItalodaCruz/marvel-angular-studies.git
cd marvel-angular-studies
npm install
```

Crie um `.env` na raiz. Os valores abaixo são fictícios:

```bash
TMDB_READ_ACCESS_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.exemplo.nao-usar
PORT=4000
```

`PORT` é opcional. Sem ela, o servidor SSR usa 4000. O dev server não lê `PORT` desse arquivo para a porta 4200.

Desenvolvimento:

```bash
npm start
```

O script real é `node --env-file=.env ./node_modules/@angular/cli/bin/ng.js serve`. Só esse script carrega o `.env` automaticamente. A aplicação fica em `http://localhost:4200/`.

Build de produção:

```bash
npm run build
```

O script é `ng build`, configuração padrão `production`, saída em `dist/`. Esse comando não usa `--env-file`. Durante o prerender, o processo precisa enxergar `TMDB_READ_ACCESS_TOKEN` se a geração executar as chamadas da home. Exporte a variável no ambiente antes do build, ou o processo não terá o token que `tmdbFetch` exige.

Servidor SSR do artefato:

```bash
npm run serve:ssr:cineclube
```

O script é `node dist/cineclube/server/server.mjs`. Também não carrega `.env`. Para usar o arquivo local:

```bash
node --env-file=.env dist/cineclube/server/server.mjs
```

Esse segundo comando não está no `package.json`. Ele só torna explícito o mecanismo de carga que o script de desenvolvimento já usa. A URL do servidor é `http://localhost:4000/`, ou a porta definida em `PORT`.

Qualidade:

```bash
npm run lint
npm test
npm run test:coverage
```

`npm test` executa `ng test`. `test:coverage` executa `ng test --coverage --watch=false`.

Há também `npm run watch` para `ng build --watch --configuration development`. Não há script `e2e`, `format` ou `start` de produção separado.

## Variáveis de ambiente

Não commite `.env`. Ele está no `.gitignore`. Nenhum valor real é documentado aqui.

| Nome | Obrigatoriedade | Finalidade | Exemplo fictício |
| --- | --- | --- | --- |
| `TMDB_READ_ACCESS_TOKEN` | Obrigatória para consultar o TMDB | Bearer token lido apenas em `tmdbFetch` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.exemplo.nao-usar` |
| `PORT` | Opcional | Porta do servidor Express gerado. Padrão 4000 | `4000` |

Diferença de carga:

| Comando | Carrega `.env`? | Onde as variáveis são lidas |
| --- | --- | --- |
| `npm start` | Sim, por `node --env-file=.env` | Processo do dev server, que executa o entry SSR |
| `npm run build` | Não | Ambiente já exportado no shell, se o prerender chamar o TMDB |
| `npm run serve:ssr:cineclube` | Não | `process.env` do processo Node que sobe `server.mjs` |

O Angular da aplicação não possui `environment.ts` com o token. O cliente só conhece caminhos relativos `/api/movies`.

## Limitações e possíveis evoluções

Isto está no código hoje e não está resolvido:

- `app.config.ts` não chama `provideHttpClient()`. `MoviesService` injeta `HttpClient`. Os testes registram o provider localmente; o bootstrap da aplicação, não.
- A única server route é prerender em `**`, sem `getPrerenderParams` para `filmes/:id/detalhes`.
- Home e detalhes não têm estado de erro de interface. A busca tem.
- `hasStorageError` existe no store e nos testes, e nenhuma tela o exibe.
- Favoritos e tema ficam só no browser. Tema não reage a uma mudança posterior do sistema operacional.
- Não há rota de 404.
- `index.html` usa `lang="en"` com interface em português.
- A logo renderiza o texto "Cineclub."; o título do documento e o pacote usam "Cineclube.".
- Tendência e detalhe não passam pelo mesmo mapper de `Movie` usado em cartaz e busca.
- O detalhe pede recomendações, similares e images e não os mostra.
- `movie-row.ts` importa o barril da própria entidade.
- Coverage não inclui `src/server`.
- Não há pipeline de CI, teste E2E, cache de resposta do TMDB nem observabilidade além de `console.error`.

Evoluções possíveis, nenhuma delas implementada:

- registrar o `HttpClient` no bootstrap e cobrir falha de carregamento na home e no detalhe;
- prerender só das rotas estáticas e `RenderMode.Server`, ou prerender com fallback, para o detalhe;
- testes E2E do fluxo buscar, abrir ficha e favoritar;
- CI executando `lint`, `test:coverage` e `build`;
- cache de curta duração no Express para tendência e now playing;
- exibir erro de persistência e, se existir backend de usuário, mover favoritos para lá;
- alinhar `lang`, nome da marca e um mapper único de imagens;
- transfer cache de HTTP e uma estratégia explícita de hidratação, se o prerender passar a conviver com SSR por request.

## Autor

Vinicius Italo da Cruz.  
Perfil: [github.com/ViniciusItalodaCruz](https://github.com/ViniciusItalodaCruz).

O nome e o link aparecem no footer da aplicação e nos commits do repositório.
