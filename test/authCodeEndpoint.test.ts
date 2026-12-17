/**
 * /api/auth_code must always use the configured OIDC client. Taking clientId
 * from the request body let any anonymous caller replace the process-wide
 * AuthManager, so every user's next refresh/logout failed.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import fetch from 'node-fetch';
import { applyAuthEndpoints, getManager } from '../auth';

vi.mock('node-fetch', () => ({ default: vi.fn() }));
// express-session comes from the hosting service, not from baseGraphql
vi.mock('express-session', () => ({ default: vi.fn() }));

const env: any = {
  oauth: {
    baseUrl: 'http://keycloak',
    clientId: 'elody',
    tokenEndpoint: '/token',
    logoutEndpoint: '/logout',
  },
  clientSecret: 'secret',
  features: {},
};

const clientIdsSentToKeycloak = () =>
  vi
    .mocked(fetch)
    .mock.calls.map(([, init]: any) =>
      new URLSearchParams(String(init.body)).get('client_id')
    );

describe('/api/auth_code', () => {
  beforeEach(() => {
    vi.mocked(fetch).mockReset();
    vi.mocked(fetch).mockResolvedValue({
      status: 400,
      json: async () => ({ error: 'invalid_grant' }),
    } as any);
  });

  it('ignores a clientId sent by the caller', async () => {
    const app = express();
    app.use(express.json());
    app.use((req: any, _res, next) => {
      req.session = {};
      next();
    });
    applyAuthEndpoints(app, env.oauth.baseUrl, env.clientSecret, env);

    const response = await request(app)
      .post('/api/auth_code')
      .send({ authCode: 'junk', clientId: 'attacker-client', redirectUri: 'x' });
    await getManager(env).refresh('access', 'refresh').catch(() => {});

    expect(response.status).toBe(401);
    expect(response.text).toBe('Authentication failed.');
    expect(clientIdsSentToKeycloak()).toEqual(['elody', 'elody', 'elody']);
  });
});
