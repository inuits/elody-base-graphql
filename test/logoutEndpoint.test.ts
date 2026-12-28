import { afterEach, describe, expect, it, vi } from 'vitest';
import express from 'express';
import fetch from 'node-fetch';
import request from 'supertest';
import { applyAuthEndpoints } from '../auth';

vi.mock('node-fetch', () => ({ default: vi.fn() }));
vi.mock('express-session', () => ({ default: vi.fn() }));

const environment = {
  clientSecret: 'secret',
  features: {},
  oauth: {
    baseUrl: 'http://keycloak',
    clientId: 'client',
    tokenEndpoint: '/token',
    logoutEndpoint: '/logout',
  },
} as any;

const appWithSession = (destroy: (done: () => void) => void) => {
  const app = express();
  app.use((req: any, _res, next) => {
    req.session = {
      auth: { accessToken: 'access', refreshToken: 'refresh' },
      destroy,
    };
    next();
  });
  applyAuthEndpoints(app, 'http://keycloak', 'secret', environment);
  return app;
};

describe('GET /api/logout', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('answers only after Keycloak has ended its session', async () => {
    const events: string[] = [];
    vi.mocked(fetch).mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      events.push('keycloak session ended');
      return { ok: true, status: 204 } as any;
    });

    const response = await request(appWithSession((done) => done())).get(
      '/api/logout'
    );
    events.push('answered');

    expect(response.status).toBe(200);
    expect(events).toEqual(['keycloak session ended', 'answered']);
  });

  it('still ends the own session when Keycloak cannot be reached', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(fetch).mockRejectedValue(new Error('ECONNREFUSED'));
    const destroy = vi.fn((done: () => void) => done());

    const response = await request(appWithSession(destroy)).get('/api/logout');

    expect(response.status).toBe(200);
    expect(destroy).toHaveBeenCalledOnce();
  });

  it('does not wait for Keycloak without a limit', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true, status: 204 } as any);

    await request(appWithSession((done) => done())).get('/api/logout');

    expect(fetch).toHaveBeenLastCalledWith(
      'http://keycloak/logout',
      expect.objectContaining({ timeout: 5000 })
    );
  });
});
