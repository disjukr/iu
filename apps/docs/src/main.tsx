import expandMore from '@iconify-icons/material-symbols/expand-more';
import chevronRight from '@iconify-icons/material-symbols/chevron-right';
import { Heading, Icon, Paragraph, Text, glass, root } from 'iu';
import { createMemo, createSignal, For, onCleanup, Loading, onSettled } from 'solid-js';
import { render } from '@solidjs/web';
import { components, matchesSearch, pages } from './catalog';
import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-kr';
import '@fontsource-variable/noto-sans';
import 'iu/styles.css';
import './styles.css';

function route() {
  const hash = location.hash.slice(1).split('?')[0];
  if (!hash) return '/introduction';
  // Preserve links from the original single-page documentation.
  if (!hash.startsWith('/')) return hash === 'examples' ? '/components' : ['button', 'button-group'].includes(hash) ? `/components/${hash}` : `/${hash}`;
  return hash;
}

function ComponentIndex() {
  const readQuery = () => new URLSearchParams(location.hash.split('?')[1]).get('q') ?? '';
  const [query, setQuery] = createSignal(readQuery());
  const restore = () => setQuery(readQuery());
  window.addEventListener('hashchange', restore);
  onCleanup(() => window.removeEventListener('hashchange', restore));
  const filtered = createMemo(() => components.filter(page => matchesSearch(page, query())));
  function search(value: string) {
    setQuery(value);
    history.replaceState(history.state, '', '#/components' + (value ? '?' + new URLSearchParams({ q: value }) : ''));
  }
  return <section>
    <Heading as="h1" size="xl">Components</Heading>
    <div class="filter-label">
      <label class="search-label" for="component-search">Find a component</label>
      <Text size="sm" role="status">
        {filtered().length ? filtered().length + (filtered().length === 1 ? ' component' : ' components') : 'No matching components.'}
      </Text>
    </div>
    <input id="component-search" class="search" type="search" placeholder="Name, purpose, or keyword" value={query()} onInput={event => search(event.currentTarget.value)} />
    <div class={[glass, 'component-list']}>
      <For each={filtered()}>{page => <a class="component-card" href={'#' + page.path}>
        <Heading as="h2" size="xs">{page.title}</Heading>
        <span>{page.description}</span>
        <Icon icon={chevronRight} />
      </a>}</For>
    </div>
  </section>;
}

function App() {
  const [path, setPath] = createSignal(route());
  const [query, setQuery] = createSignal('');
  const [menuOpen, setMenuOpen] = createSignal(false);
  const mobile = matchMedia('(max-width: 700px)');
  const [compact, setCompact] = createSignal(mobile.matches);
  function changeLayout() {
    setCompact(mobile.matches);
    setMenuOpen(false);
    onSettled(showActiveLink);
  }
  mobile.addEventListener('change', changeLayout);
  onCleanup(() => mobile.removeEventListener('change', changeLayout));
  let main: HTMLElement | undefined;
  let sections: HTMLDivElement;
  let toggle: HTMLButtonElement;

  function showActiveLink() {
    if (!sections.clientHeight) return;
    const link = sections.querySelector<HTMLElement>('[aria-current="page"]');
    if (!link) {
      sections.scrollTop = 0;
      return;
    }
    const bounds = sections.getBoundingClientRect();
    const target = link.getBoundingClientRect();
    if (target.bottom > bounds.bottom || target.top < bounds.top) {
      sections.scrollTop += target.top - bounds.top - sections.clientHeight / 2;
    }
  }
  onSettled(showActiveLink);
  function toggleMenu() {
    setMenuOpen(!menuOpen());
    onSettled(showActiveLink);
  }
  function dismissMenu(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !menuOpen() || event.defaultPrevented) return;
    setMenuOpen(false);
    toggle.focus();
  }
  function selectLink(event: MouseEvent) {
    // A link to the current page won't trigger hashchange.
    if (menuOpen() && (event.target as Element).closest('a')?.hash === location.hash) navigate();
  }
  const current = () => pages.find(page => page.path === path());
  const neighbors = () => {
    const index = components.findIndex(page => page.path === path());
    return [
      { label: 'Previous', page: components[index - 1] },
      { label: 'Next', page: components[index + 1] },
    ].filter(entry => entry.page);
  };
  const title = () => path() === '/components' ? 'Components' : current()?.title ?? 'Page not found';
  document.title = `${title()} — iu`;
  function navigate() {
    const next = route();
    setPath(next);
    setMenuOpen(false);
    setQuery('');
    document.title = `${next === '/components' ? 'Components' : pages.find(page => page.path === next)?.title ?? 'Page not found'} — iu`;
    // A deferred focus would steal the first keystroke from a newly focused field.
    main?.focus({ preventScroll: true });
    // Lazy pages can commit after the next animation frame.
    onSettled(() => {
      if (document.activeElement === main) window.scrollTo(0, 0);
      showActiveLink();
    });
  }
  window.addEventListener('hashchange', navigate);
  onCleanup(() => window.removeEventListener('hashchange', navigate));
  const groups = () => [...new Set(pages.map(page => page.group))];
  const results = createMemo(() => pages.filter(page => matchesSearch(page, query())));

  return <div class={['site', root]}>
    <a class="skip-link" href="#content" onClick={event => { event.preventDefault(); main?.focus(); }}>Skip to content</a>
    <header class="header" onKeyDown={dismissMenu}>
      <div class="header-inner">
        <a href="#/introduction" class="wordmark" aria-label="iu home">iu<span>Documentation</span></a>
        <button class="menu-toggle" type="button" aria-expanded={menuOpen() ? 'true' : 'false'} aria-controls="docs-navigation" ref={el => { toggle = el; }} onClick={toggleMenu}>
          Documentation <Icon icon={expandMore} />
        </button>
      </div>
    </header>
    <div class={['layout', menuOpen() && 'menu-open']}>
      <nav id="docs-navigation" onClick={selectLink} onKeyDown={dismissMenu} inert={compact() && !menuOpen()} class="sidebar" aria-label="Documentation navigation">
        <div class="nav-content">
          <label class="search-label" for="docs-search">Search documentation</label>
          <input id="docs-search" class="search" type="search" value={query()} onInput={event => {
            setQuery(event.currentTarget.value);
            sections.scrollTop = 0;
            if (!event.currentTarget.value) onSettled(showActiveLink);
          }} />
          <a href="#/components" aria-current={path() === '/components' ? 'page' : undefined}>All components</a>
          <div class="nav-sections" ref={el => { sections = el; }}>
            {groups().map(group => <div class="nav-group" hidden={!results().some(page => page.group === group)}>
              <Heading as="h2" class="nav-label">{group}</Heading>
              {results().filter(page => page.group === group).sort((a, b) => a.kind === 'component' && b.kind === 'component' ? a.title.localeCompare(b.title) : 0).map(page =>
                <a href={`#${page.path}`} aria-current={path() === page.path ? 'page' : undefined}>{page.title}</a>)}
            </div>)}
          </div>
          {query().trim() && <Text as="p" size="sm" role="status">{results().length ? `${results().length} results` : 'No matching documentation.'}</Text>}
        </div>
      </nav>
      <main id="content" ref={el => { main = el; }} tabindex={-1}>
        <Loading fallback={<Text as="p" size="sm" role="status">Loading documentation…</Text>}>{path() === '/components' ? <ComponentIndex /> : current() ? current()!.render() : <section><Heading as="h1" size="xl">Page not found</Heading><Paragraph>This documentation page does not exist.</Paragraph><a href="#/components">Browse components</a></section>}</Loading>
        {current()?.kind === 'component' && <div class="page-links">
          <a href="#/components">All components</a>
          {neighbors().map(({ page, label }) => <a href={`#${page.path}`}><span>{label}</span> {page.title}</a>)}
        </div>}
      </main>
    </div>
  </div>;
}

render(() => <App />, document.getElementById('app')!);
