import {NextResponse,type NextRequest} from 'next/server';
import {keys,resolveClub} from './app/club-registry';
// Match canonical URL bytes from the request, not the differently normalized static-manifest path.
// The chosen header is replaced on every request and contains only an allowlisted ASCII ID.
const routes=new Map(keys.map(k=>['/clients/'+encodeURIComponent(k),resolveClub(k)!.id]));
export function proxy(req:NextRequest){const authority=(req.headers.get('host')??'').toLowerCase();const local=/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(authority);const selected=(process.env.RAVEN_DEMO_HOST??'').trim().toLowerCase();const hosted=/^[a-z0-9.-]+$/.test(selected) && selected.includes('.') && authority===selected;const active=(local && process.env.RAVEN_PRIVATE_PREVIEW==='1') || hosted;const id=active?routes.get(req.nextUrl.pathname):undefined;if(!id)return new NextResponse('Страница не найдена',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'private, no-store'}});const h=new Headers(req.headers);h.set('x-local-demo-key',id);return NextResponse.next({request:{headers:h}});}
export const config={matcher:'/clients/:path*'};
