import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { NextConfig } from 'next';
import artRevision from './app/art-revision.json';

// Serve only the bytes that actually own this immutable name. Both next
// build and next start reject a stale revision rather than overwrite it.
const directory = join(process.cwd(), 'public', 'art');
const artFiles = readdirSync(directory).filter(name => /^[a-z0-9-]+[.]webp$/.test(name)).sort();
const artHash = createHash('sha256');
for (const name of artFiles) {
  artHash.update(name + '\0');
  artHash.update(createHash('sha256').update(readFileSync(join(directory, name))).digest());
}
if (artHash.digest('hex').slice(0, 20) !== artRevision)
  throw new Error('Public art changed. Run node tools/stamp-art.mjs before building or starting.');
const versionedArt =
  '/art/v-' + artRevision + '/:file(' + artFiles.map(name => name.replace('.', '[.]')).join('|') + ')';
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  reactStrictMode: true,
  experimental: { cpus: 2 },
  images: { formats: ['image/webp'], qualities: [75, 86, 92], minimumCacheTTL: 2678400 },
  async rewrites() {
    return { beforeFiles: [{ source: versionedArt, destination: '/art/:file' }], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      {
        source: versionedArt,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; form-action 'none'; frame-ancestors 'none'",
          },
        ],
      },
    ];
  },
};
export default config;
