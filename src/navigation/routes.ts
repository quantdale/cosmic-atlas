/**
 * Cosmic Atlas 2.5D URL routing — `BASE_URL`-aware parsing, building,
 * `404.html` `?redirect=` recovery, `?rm=1` reduced-motion parsing, and
 * loop-free History API synchronization.
 */

export const DEFAULT_ROOT_NODE_ID = 'astral-chart';

export interface ParsedAtlasRoute {
  readonly nodeId: string;
  readonly reducedMotionParam: boolean | null;
  readonly backendOverride: 'webgl2' | 'canvas2d' | null;
}

export function normalizeBasePath(baseUrl: string): string {
  const trimmed = baseUrl.trim();
  if (!trimmed || trimmed === '/') return '/';
  const withLead = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * Consume a `?redirect=` query emitted by `public/404.html` on 404-catch hosts
 * (e.g., GitHub Pages) and return the recovered `{ pathname, search }`.
 */
export function unwrapRedirectQuery(
  pathname: string,
  search: string
): { pathname: string; search: string; recovered: boolean } {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const redirect = params.get('redirect');
  if (!redirect || !redirect.startsWith('/')) {
    return { pathname, search, recovered: false };
  }
  const qIdx = redirect.indexOf('?');
  const hIdx = redirect.indexOf('#');
  const cut =
    qIdx !== -1 && hIdx !== -1
      ? Math.min(qIdx, hIdx)
      : qIdx !== -1
        ? qIdx
        : hIdx !== -1
          ? hIdx
          : redirect.length;
  const recoveredPath = redirect.slice(0, cut) || '/';
  const recoveredSearch =
    qIdx !== -1 ? redirect.slice(qIdx, hIdx !== -1 && hIdx > qIdx ? hIdx : undefined) : '';
  return { pathname: recoveredPath, search: recoveredSearch, recovered: true };
}

/**
 * Parse pathname + search relative to `baseUrl` (default `/`).
 * Accepts `/`, `/atlas`, `/atlas/<node-id>`, or `<base>/atlas/<node-id>`.
 * Gracefully ignores unknown legacy query keys (`?legacy=1`, `?tb=`, `?dc=`).
 */
export function parseAtlasRoute(
  pathname: string,
  search: string,
  knownNodeIds: ReadonlySet<string>,
  baseUrl = '/',
  fallbackRootId = DEFAULT_ROOT_NODE_ID
): ParsedAtlasRoute {
  const unwrapped = unwrapRedirectQuery(pathname, search);
  const base = normalizeBasePath(baseUrl);
  let relPath = unwrapped.pathname;
  if (base !== '/' && relPath.startsWith(base)) {
    relPath = `/${relPath.slice(base.length)}`;
  } else if (base !== '/' && `${relPath}/` === base) {
    relPath = '/';
  }

  const segments = relPath
    .split(/[?#]/, 1)[0]!
    .split('/')
    .filter((s) => s.length > 0)
    .map(safeDecode);

  let candidate = fallbackRootId;
  if (segments.length >= 2 && segments[0]!.toLowerCase() === 'atlas') {
    const token = segments[1]!.trim();
    if (token.length > 0 && knownNodeIds.has(token)) {
      candidate = token;
    }
  } else if (segments.length === 1 && segments[0]!.toLowerCase() !== 'atlas') {
    const token = segments[0]!.trim();
    if (knownNodeIds.has(token)) candidate = token;
  }

  const params = new URLSearchParams(
    unwrapped.search.startsWith('?') ? unwrapped.search.slice(1) : unwrapped.search
  );
  const rmRaw = params.get('rm');
  const reducedMotionParam =
    rmRaw === '1' || rmRaw === 'true' ? true : rmRaw === '0' || rmRaw === 'false' ? false : null;
  const backendRaw = params.get('backend');
  const backendOverride = backendRaw === 'webgl2' || backendRaw === 'canvas2d' ? backendRaw : null;

  return {
    nodeId: knownNodeIds.has(candidate) ? candidate : fallbackRootId,
    reducedMotionParam,
    backendOverride
  };
}

export function buildAtlasUrl(
  nodeId: string,
  baseUrl = '/',
  searchParams?: URLSearchParams
): string {
  const base = normalizeBasePath(baseUrl);
  const cleanId = encodeURIComponent(nodeId.trim() || DEFAULT_ROOT_NODE_ID);
  const path = `${base}atlas/${cleanId}`;
  const query =
    searchParams && [...searchParams.keys()].length > 0 ? `?${searchParams.toString()}` : '';
  return `${path}${query}`;
}

export interface HistoryBinding25D {
  push(nodeId: string): void;
  replace(nodeId: string): void;
  unsubscribe(): void;
}

export function bindHistoryRouting25D(options: {
  baseUrl?: string;
  knownNodeIds: ReadonlySet<string>;
  rootNodeId?: string;
  onRouteChange: (route: ParsedAtlasRoute) => void;
}): HistoryBinding25D {
  const baseUrl = normalizeBasePath(options.baseUrl ?? '/');
  const rootId = options.rootNodeId ?? DEFAULT_ROOT_NODE_ID;
  const canUseHistory =
    typeof window !== 'undefined' &&
    typeof window.history !== 'undefined' &&
    typeof window.history.pushState === 'function';

  const preserveSafeQuery = (): URLSearchParams => {
    const out = new URLSearchParams();
    if (typeof window === 'undefined') return out;
    const unwrapped = unwrapRedirectQuery(window.location.pathname, window.location.search);
    const current = new URLSearchParams(unwrapped.search);
    for (const key of ['rm', 'backend', 'atlas25d']) {
      const val = current.get(key);
      if (val !== null) out.set(key, val);
    }
    return out;
  };

  const apply = (nodeId: string, mode: 'push' | 'replace'): void => {
    if (!canUseHistory) return;
    const url = buildAtlasUrl(nodeId, baseUrl, preserveSafeQuery());
    const current = `${window.location.pathname}${window.location.search}`;
    if (current === url) return;
    try {
      if (mode === 'push') {
        window.history.pushState({ cosmicAtlasNodeId: nodeId }, '', url);
      } else {
        window.history.replaceState({ cosmicAtlasNodeId: nodeId }, '', url);
      }
    } catch {
      // Sandboxed/file:// contexts degrade gracefully
    }
  };

  const onPopState = (): void => {
    const parsed = parseAtlasRoute(
      window.location.pathname,
      window.location.search,
      options.knownNodeIds,
      baseUrl,
      rootId
    );
    options.onRouteChange(parsed);
  };

  if (canUseHistory) {
    window.addEventListener('popstate', onPopState);
  }

  return {
    push: (nodeId) => apply(nodeId, 'push'),
    replace: (nodeId) => apply(nodeId, 'replace'),
    unsubscribe: () => {
      if (canUseHistory) window.removeEventListener('popstate', onPopState);
    }
  };
}
