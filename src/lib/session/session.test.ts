import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/headers', () => ({
  cookies: vi.fn(),
}));

import { cookies } from 'next/headers';
import { getSession, requireSession, getToken } from './session';

describe('session', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    delete process.env.API_URL;
    process.env.API_URL = 'http://test-api';
  });

  describe('getSession', () => {
    it('returns null when no access_token cookie', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue(undefined),
      } as any);

      const result = await getSession();
      expect(result).toBeNull();
    });

    it('returns null when cookie value is empty', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: '' }),
      } as any);

      const result = await getSession();
      expect(result).toBeNull();
    });

    it('returns null when API returns non-ok response', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'test-token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: false,
        json: vi.fn(),
      });

      const result = await getSession();
      expect(result).toBeNull();
    });

    it('returns user when API returns valid session', async () => {
      const mockUser = { id: 'user-1', email: 'test@test.com', fullName: 'Test User' };

      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'valid-token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(mockUser),
      });

      const result = await getSession();
      expect(result).toEqual(mockUser);
    });

    it('sends Authorization header with token', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'bearer-token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ id: '1', email: 'test@test.com' }),
      });

      await getSession();

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api/auth/me',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer bearer-token',
          }),
        })
      );
    });

    it('returns null on fetch error', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockRejectedValue(new Error('Network error'));

      const result = await getSession();
      expect(result).toBeNull();
    });

    it('returns null on JSON parse error', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
      });

      const result = await getSession();
      expect(result).toBeNull();
    });
  });

  describe('requireSession', () => {
    it('throws Error when no session', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue(undefined),
      } as any);

      await expect(requireSession()).rejects.toThrow('Unauthorized');
    });

    it('returns user when session exists', async () => {
      const mockUser = { id: 'user-1', email: 'test@test.com' };

      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'valid-token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(mockUser),
      });

      const result = await requireSession();
      expect(result).toEqual(mockUser);
    });
  });

  describe('getToken', () => {
    it('returns null when no access_token cookie', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue(undefined),
      } as any);

      const result = await getToken();
      expect(result).toBeNull();
    });

    it('returns token value when cookie exists', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'my-jwt-token' }),
      } as any);

      const result = await getToken();
      expect(result).toBe('my-jwt-token');
    });

    it('returns empty string when cookie value is empty string', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: '' }),
      } as any);

      const result = await getToken();
      expect(result).toBe('');
    });
  });
});