/**
 * REST routes must decide the IP whitelist on req.ip (resolved through
 * 'trust proxy', as GraphQL does), never on the raw X-Forwarded-For header
 * the caller controls. Here the caller claims 188.118.23.161 and the ingress
 * appended its real address 6.6.6.6.
 */
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import http from 'node:http';
import express from 'express';
import request from 'supertest';
import { setCurrentEnvironment } from '../environment';
import { applyDownloadEndpoint } from '../endpoints/downloadEndpoint';
import { applyUploadEndpoint } from '../endpoints/uploadEndpoint';
import { applyExportXlsxEndpoint } from '../endpoints/exportXlsxEndpoint';

// express-session comes from the hosting service, not from baseGraphql
vi.mock('express-session', () => ({ default: vi.fn() }));

let upstream: http.Server;
let upstreamAuthorization: string | undefined;

const app = () => {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use((req: any, _res, next) => {
    req.session = {};
    next();
  });
  applyDownloadEndpoint(app);
  applyUploadEndpoint(app);
  applyExportXlsxEndpoint(app);
  return app;
};

const whitelistFor = (pattern: string) =>
  setCurrentEnvironment({
    api: {
      collectionApiUrl: `http://127.0.0.1:${(upstream.address() as any).port}`,
    },
    features: {
      ipWhiteListing: {
        whiteListedIpAddresses: [pattern],
        tokenToUseForWhiteListedIpAddresses: 'WHITELIST-TOKEN',
      },
    },
  } as any);

const routes: [string, string, string][] = [
  ['/api/download/csv', '{"parentId":"p1"}', 'application/json'],
  ['/api/upload/csv?parentId=p1', 'a,b', 'text/plain'],
  ['/api/export/xlsx', '{"type":"asset","ids":["a"]}', 'application/json'],
];

describe('IP whitelist on REST routes', () => {
  beforeAll(
    () =>
      new Promise<void>((resolve) => {
        upstream = http
          .createServer((req, res) => {
            upstreamAuthorization = req.headers.authorization;
            res.end('"ok"');
          })
          .listen(0, resolve);
      })
  );
  afterAll(() => upstream.close());

  it.each(routes)(
    '%s ignores a spoofed X-Forwarded-For entry',
    async (path, body, type) => {
      whitelistFor('188.118.*');
      upstreamAuthorization = undefined;
      await request(app())
        .post(path)
        .set('content-type', type)
        .set('x-forwarded-for', '188.118.23.161, 6.6.6.6')
        .send(body);
      expect(upstreamAuthorization).not.toBe('Bearer WHITELIST-TOKEN');
    }
  );

  it.each(routes)(
    '%s still gives the token to a whitelisted address',
    async (path, body, type) => {
      whitelistFor('6.6.6.6');
      upstreamAuthorization = undefined;
      await request(app())
        .post(path)
        .set('content-type', type)
        .set('x-forwarded-for', '188.118.23.161, 6.6.6.6')
        .send(body);
      expect(upstreamAuthorization).toBe('Bearer WHITELIST-TOKEN');
    }
  );
});
