/**
 * A failed upload (e.g. an anonymous caller, collection-api answers 401) must
 * end the response once: a second end() emits ERR_STREAM_WRITE_AFTER_END,
 * which nobody handles in production and takes the whole BFF down.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import http from 'node:http';
import express from 'express';
import request from 'supertest';
import { applyUploadEndpoint } from '../endpoints/uploadEndpoint';
import { setCurrentEnvironment } from '../environment';
import { AuthRESTDataSource } from '../auth/AuthRESTDataSource';

// express-session comes from the hosting service, not from baseGraphql
vi.mock('express-session', () => ({ default: vi.fn() }));
vi.mock('../auth/AuthRESTDataSource', () => ({
  AuthRESTDataSource: vi.fn(),
}));

const unauthorized = Object.assign(new Error('401: Unauthorized'), {
  extensions: { response: { status: 401 } },
});

const unexpiredJwt = ['{"alg":"none"}', '{"exp":9999999999}']
  .map((part) => Buffer.from(part).toString('base64url'))
  .concat('sig')
  .join('.');

const appCollectingResponseErrors = (errors: Error[], session: any = {}) => {
  const app = express();
  app.use((req: any, res, next) => {
    req.session = session;
    res.on('error', (e) => errors.push(e));
    next();
  });
  applyUploadEndpoint(app);
  return app;
};

describe('upload endpoints', () => {
  beforeEach(() => {
    setCurrentEnvironment({
      api: { collectionApiUrl: 'http://collection-api' },
      features: {},
    } as any);
    vi.mocked(AuthRESTDataSource).mockImplementation(function (this: any) {
      this.post = vi.fn().mockRejectedValue(unauthorized);
    } as any);
  });

  it.each(['/api/upload/csv', '/api/upload/xml'])(
    '%s answers 401 once when collection-api refuses',
    async (path) => {
      const errors: Error[] = [];
      const loggedIn = { auth: { accessToken: unexpiredJwt } };
      const response = await request(
        appCollectingResponseErrors(errors, loggedIn)
      )
        .post(path)
        .set('content-type', 'text/plain')
        .send('a,b\n1,2');

      expect(response.status).toBe(401);
      await new Promise((r) => setImmediate(r));
      expect(errors).toEqual([]);
    }
  );
});

describe('upload error responses', () => {
  it.each(['/api/upload/csv', '/api/upload/xml'])(
    '%s returns the upstream status and body but no internal details',
    async (path) => {
      const rejected = Object.assign(new Error('422: Unprocessable Entity'), {
        stack: 'Error: at /app/node_modules/secret.js',
        extensions: {
          response: {
            url: 'http://collection-api.internal:8000/batch',
            status: 422,
            body: { errors: { entities: ['row 2: bad value'] } },
          },
        },
      });
      vi.mocked(AuthRESTDataSource).mockImplementation(function (this: any) {
        this.post = vi.fn().mockRejectedValue(rejected);
      } as any);
      const loggedIn = { auth: { accessToken: unexpiredJwt } };

      const response = await request(appCollectingResponseErrors([], loggedIn))
        .post(path)
        .set('content-type', 'text/plain')
        .send('a,b\n1,2');

      expect(response.status).toBe(422);
      expect(JSON.parse(response.text)).toEqual({
        extensions: {
          response: {
            status: 422,
            body: { errors: { entities: ['row 2: bad value'] } },
          },
        },
      });
    }
  );
});

describe('upload endpoints without a token', () => {
  it.each(['/api/upload/csv', '/api/upload/xml'])(
    '%s answers 401 before reading the body',
    async (path) => {
      setCurrentEnvironment({
        api: { collectionApiUrl: 'http://collection-api' },
        features: {},
      } as any);
      const server = appCollectingResponseErrors([]).listen(0);
      const port = (server.address() as any).port;

      // the body never ends: only a handler that checks auth first can answer
      const status = await new Promise<number | string>((resolve) => {
        const req = http.request(
          {
            port,
            path,
            method: 'POST',
            headers: { 'content-type': 'text/plain' },
          },
          (res) => resolve(res.statusCode!)
        );
        req.on('error', () => {});
        req.write('a,b\n');
        setTimeout(() => resolve('no answer'), 500);
      });
      server.closeAllConnections();
      server.close();

      expect(status).toBe(401);
    }
  );
});
