/**
 * Logout is fire-and-forget towards Keycloak. If Keycloak is unreachable the
 * failure must be logged, not thrown: a throw there is an unhandled rejection
 * and Node exits, taking the BFF down for every user.
 */
import { describe, it, expect, vi } from 'vitest';
import fetch from 'node-fetch';
import { AuthManager } from '../auth/auth-manager';

vi.mock('node-fetch', () => ({ default: vi.fn() }));

describe('AuthManager.logout', () => {
  it('logs instead of throwing when Keycloak is unreachable', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('ECONNREFUSED'));
    const unhandled: unknown[] = [];
    const onUnhandled = (reason: unknown) => unhandled.push(reason);
    process.on('unhandledRejection', onUnhandled);
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await new AuthManager('http://kc', 'elody', 's', '/token', '/logout').logout(
      'access',
      'refresh'
    );
    await new Promise((r) => setTimeout(r, 10));
    process.off('unhandledRejection', onUnhandled);

    expect(unhandled).toEqual([]);
    expect(consoleError).toHaveBeenCalled();
  });
});
