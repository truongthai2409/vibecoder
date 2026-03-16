import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/headers', () => ({
  cookies: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}));

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { loginAction } from '@/app/(login)/action/login';

describe('loginAction', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    delete process.env.API_URL;
    process.env.API_URL = 'http://test-api';
  });

  describe('input validation', () => {
    it('returns error when email is missing', async () => {
      const formData = new FormData();
      formData.append('password', 'password123');

      const result = await loginAction({ error: undefined }, formData);

      expect(result.error).toBe('Email và mật khẩu là bắt buộc');
    });

    it('returns error when password is missing', async () => {
      const formData = new FormData();
      formData.append('email', 'test@test.com');

      const result = await loginAction({ error: undefined }, formData);

      expect(result.error).toBe('Email và mật khẩu là bắt buộc');
    });

    it('returns error when both email and password are missing', async () => {
      const formData = new FormData();

      const result = await loginAction({ error: undefined }, formData);

      expect(result.error).toBe('Email và mật khẩu là bắt buộc');
    });

    it('returns error when email is empty string', async () => {
      const formData = new FormData();
      formData.append('email', '');
      formData.append('password', 'password123');

      const result = await loginAction({ error: undefined }, formData);

      expect(result.error).toBe('Email và mật khẩu là bắt buộc');
    });

    it('returns error when password is empty string', async () => {
      const formData = new FormData();
      formData.append('email', 'test@test.com');
      formData.append('password', '');

      const result = await loginAction({ error: undefined }, formData);

      expect(result.error).toBe('Email và mật khẩu là bắt buộc');
    });

    it('returns error when API_URL is not configured', async () => {
      delete process.env.API_URL;

      const formData = new FormData();
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');

      const result = await loginAction({ error: undefined }, formData);

      expect(result.error).toBe('Lỗi cấu hình server');
    });
  });

  describe('API integration', () => {
    it('calls API with correct credentials', async () => {
      const mockCookieStore = {
        set: vi.fn(),
        get: vi.fn(),
      };
      vi.mocked(cookies).mockResolvedValue(mockCookieStore as any);

      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
        }),
      });

      vi.mocked(redirect).mockImplementation(() => {
        throw new Error('NEXT_REDIRECT');
      });

      const formData = new FormData();
      formData.append('email', 'user@example.com');
      formData.append('password', 'securepass');

      try {
        await loginAction({ error: undefined }, formData);
      } catch (e) {
        if ((e as Error).message !== 'NEXT_REDIRECT') throw e;
      }

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api/auth/login',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ email: 'user@example.com', password: 'securepass' }),
        })
      );
    });

    it('returns error when credentials are invalid', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
      });

      const formData = new FormData();
      formData.append('email', 'wrong@example.com');
      formData.append('password', 'wrongpass');

      const result = await loginAction({ error: undefined }, formData);

      expect(result.error).toBe('Invalid credentials');
    });

    it('returns generic error on network failure', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const formData = new FormData();
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');

      const result = await loginAction({ error: undefined }, formData);

      expect(result.error).toBe('Server error');
    });

    it('sets httpOnly cookies on successful login', async () => {
      const mockCookieStore = {
        set: vi.fn(),
        get: vi.fn(),
      };
      vi.mocked(cookies).mockResolvedValue(mockCookieStore as any);

      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({
          accessToken: 'test-access-token',
          refreshToken: 'test-refresh-token',
        }),
      });

      vi.mocked(redirect).mockImplementation(() => {
        throw new Error('NEXT_REDIRECT');
      });

      const formData = new FormData();
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');

      try {
        await loginAction({ error: undefined }, formData);
      } catch (e) {
        if ((e as Error).message !== 'NEXT_REDIRECT') throw e;
      }

      expect(mockCookieStore.set).toHaveBeenCalledWith(
        'access_token',
        'test-access-token',
        expect.objectContaining({
          httpOnly: true,
          path: '/',
        })
      );

      expect(mockCookieStore.set).toHaveBeenCalledWith(
        'refresh_token',
        'test-refresh-token',
        expect.objectContaining({
          httpOnly: true,
          path: '/',
        })
      );
    });
  });

  describe('prevState handling', () => {
    it('accepts previous state and returns new state', async () => {
      const prevState = { error: 'Previous error' };
      const formData = new FormData();

      const result = await loginAction(prevState, formData);

      expect(result).toHaveProperty('error');
      expect(result.error).not.toBe('Previous error');
    });
  });
});