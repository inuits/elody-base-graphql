import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { applyExportEndpoint } from '../endpoints/exportEndpoint';
import { fetchWithTokenRefresh } from '../endpoints/fetchWithToken';
import { setCurrentEnvironment } from '../environment';
import { createTestApp, getMockEnvironment } from './utils/initTestApp';

vi.mock('../endpoints/fetchWithToken', () => ({
  fetchWithTokenRefresh: vi.fn(),
}));

describe('Export csv endpoint', () => {
  it('answers 401 without internal details when there is no valid token', async () => {
    const env = getMockEnvironment({
      api: { collectionApiUrl: 'http://mock-collection-api.com' },
    });
    setCurrentEnvironment(env);
    vi.mocked(fetchWithTokenRefresh).mockRejectedValue(
      Object.assign(new Error('AUTH | NO VALID TOKEN'), {
        extensions: { statusCode: 401 },
      })
    );

    const response = await request(createTestApp(applyExportEndpoint, env))
      .post('/api/export/csv')
      .send({ type: 'inscription', ids: ['id-1'] });

    expect(response.status).toBe(401);
    expect(response.text).toBe('Export failed.');
  });
});
