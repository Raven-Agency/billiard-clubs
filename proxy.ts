import { NextResponse, type NextRequest } from 'next/server';
import { keys, resolveClub } from './app/club-registry';
import aliases from './app/legacy-client-routes.json';

const routes = new Map(keys.map(k => ['/clients/'+k, resolveClub(k)!.id]));
const redirects = new Map(Object.entries(aliases).map(([k, target]) =>
  ['/clients/'+encodeURIComponent(k), '/clients/'+target]));
const unavailable = () => new NextResponse('Страница не найдена', {status:404,
  headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'private, no-store'}});

export function proxy(req: NextRequest) {
  const authority = (req.headers.get('host')??'').toLowerCase();
  const local = /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(authority);
  const selected = (process.env.RAVEN_DEMO_HOST??'').trim().toLowerCase();
  const hosted = /^[a-z0-9.-]+$/.test(selected) && selected.includes('.') && authority===selected;
  if (!((local && process.env.RAVEN_PRIVATE_PREVIEW==='1') || hosted)) return unavailable();
  // Compare encoded path bytes (percent hex is case-insensitive). Never decode twice.
  const path = req.nextUrl.pathname.replace(/%[a-f\d]{2}/gi, s=>s.toUpperCase());
  const target = redirects.get(path);
  if (target) {
    // Next's middleware requires an absolute redirect. Build its origin only
    // from the already allowlisted authority; ignore arbitrary forwarded hosts.
    const dest = new URL(target, req.nextUrl.protocol+'//'+authority);
    dest.search = req.nextUrl.search;
    return NextResponse.redirect(dest, {status:308, headers:{'Cache-Control':'private, no-store'}});
  }
  const id = routes.get(path);
  if (!id) return unavailable();
  const h = new Headers(req.headers);
  h.set('x-local-demo-key',id);
  return NextResponse.next({request:{headers:h}});
}
export const config={matcher:'/clients/:path*'};
