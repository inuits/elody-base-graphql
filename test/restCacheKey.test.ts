/**
 * The REST cache is shared by the whole process, so its key must include who
 * asked (token) and for which tenant; a URL-only key would serve one user's
 * cached response to another as soon as collection-api sends cacheable headers.
 */
import { describe, it, expect, vi } from 'vitest';
import { AuthRESTDataSource } from '../auth/AuthRESTDataSource';

// express-session comes from the hosting service, not from baseGraphql
vi.mock('express-session', () => ({ default: vi.fn() }));

class Probe extends AuthRESTDataSource {
  key(headers: Record<string, string>) {
    return this.cacheKeyFor(new URL('http://collection-api/entities/1'), {
      method: 'GET',
      headers,
    } as any);
  }
}

const probe = new Probe({ environment: {} as any, session: {} });
const alice = { Authorization: 'Bearer alice', 'X-tenant-id': 'tenant-a' };

describe('AuthRESTDataSource cache key', () => {
  it('differs per token', () => {
    expect(probe.key(alice)).not.toBe(
      probe.key({ ...alice, Authorization: 'Bearer bob' })
    );
  });

  it('differs per tenant', () => {
    expect(probe.key(alice)).not.toBe(
      probe.key({ ...alice, 'X-tenant-id': 'tenant-b' })
    );
  });

  it('also sees lowercase header names', () => {
    expect(
      probe.key({ authorization: 'Bearer bob', 'x-tenant-id': 'tenant-a' })
    ).not.toBe(
      probe.key({ authorization: 'Bearer eve', 'x-tenant-id': 'tenant-a' })
    );
  });

  it('is stable for the same caller and does not contain the token', () => {
    expect(probe.key(alice)).toBe(probe.key({ ...alice }));
    expect(probe.key(alice)).not.toContain('alice');
  });
});
