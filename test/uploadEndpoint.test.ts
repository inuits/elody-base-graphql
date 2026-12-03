/**
 * A failed upload (e.g. an anonymous caller, collection-api answers 401) must
 * end the response once: a second end() emits ERR_STREAM_WRITE_AFTER_END,
 * which nobody handles in production and takes the whole BFF down.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import { applyUploadEndpoint } from '../endpoints/uploadEndpoint';
import { setCurrentEnvironment } from '../environment';
import { AuthRESTDataSource } from '../auth/AuthRESTDataSource';

vi.mock('../auth/AuthRESTDataSource', () => ({
  AuthRESTDataSource: vi.fn(),
}));

const unauthorized = Object.assign(new Error('401: Unauthorized'), {
  extensions: { response: { status: 401 } },
});

const appCollectingResponseErrors = (errors: Error[]) => {
  const app = express();
  app.use((req: any, res, next) => {
    req.session = {};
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
      const response = await request(appCollectingResponseErrors(errors))
        .post(path)
        .set('content-type', 'text/plain')
        .send('a,b\n1,2');

      expect(response.status).toBe(401);
      await new Promise((r) => setImmediate(r));
      expect(errors).toEqual([]);
    }
  );
});
