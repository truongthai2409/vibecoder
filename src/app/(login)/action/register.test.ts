import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}));

import { redirect } from 'next/navigation';
import { registerAction } from '@/app/(login)/action/register';

describe('registerAction', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    delete process.env.API_URL;
    process.env.API_URL = 'http://test-api';
  });

  describe('input validation', () => {
    it('returns error when fullName is missing', async () => {
      const formData = new FormData();
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');
      formData.append('confirmPassword', 'password123');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Tất cả trường là bắt buộc');
    });

    it('returns error when email is missing', async () => {
      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('password', 'password123');
      formData.append('confirmPassword', 'password123');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Tất cả trường là bắt buộc');
    });

    it('returns error when password is missing', async () => {
      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('confirmPassword', 'password123');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Tất cả trường là bắt buộc');
    });

    it('returns error when confirmPassword is missing', async () => {
      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Tất cả trường là bắt buộc');
    });

    it('returns error when passwords do not match', async () => {
      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');
      formData.append('confirmPassword', 'differentpassword');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Mật khẩu không khớp');
    });

    it('returns error when password is too short', async () => {
      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('password', 'short');
      formData.append('confirmPassword', 'short');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Mật khẩu phải có ít nhất 6 ký tự');
    });

    it('returns error when password is exactly 5 characters', async () => {
      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('password', '12345');
      formData.append('confirmPassword', '12345');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Mật khẩu phải có ít nhất 6 ký tự');
    });

    it('accepts password with exactly 6 characters', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
      });

      vi.mocked(redirect).mockImplementation(() => {
        throw new Error('NEXT_REDIRECT');
      });

      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('password', '123456');
      formData.append('confirmPassword', '123456');

      try {
        await registerAction({ error: undefined }, formData);
      } catch (e) {
        if ((e as Error).message !== 'NEXT_REDIRECT') throw e;
      }

      expect(mockFetch).toHaveBeenCalled();
    });

    it('returns error when API_URL is not configured', async () => {
      delete process.env.API_URL;

      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');
      formData.append('confirmPassword', 'password123');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Lỗi cấu hình server');
    });
  });

  describe('API integration', () => {
    it('calls API with correct data', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
      });

      vi.mocked(redirect).mockImplementation(() => {
        throw new Error('NEXT_REDIRECT');
      });

      const formData = new FormData();
      formData.append('fullName', 'John Doe');
      formData.append('email', 'john@example.com');
      formData.append('password', 'securepass');
      formData.append('confirmPassword', 'securepass');

      try {
        await registerAction({ error: undefined }, formData);
      } catch (e) {
        if ((e as Error).message !== 'NEXT_REDIRECT') throw e;
      }

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api/auth/register',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({
            fullName: 'John Doe',
            email: 'john@example.com',
            password: 'securepass',
          }),
        })
      );
    });

    it('returns error when registration fails', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
      });

      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');
      formData.append('confirmPassword', 'password123');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Đăng ký thất bại. Vui lòng thử lại.');
    });

    it('returns generic error on network failure', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');
      formData.append('confirmPassword', 'password123');

      const result = await registerAction({ error: undefined }, formData);

      expect(result.error).toBe('Lỗi server');
    });
  });

  describe('redirect on success', () => {
    it('redirects to login page on successful registration', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
      });

      vi.mocked(redirect).mockImplementation(() => {
        throw new Error('NEXT_REDIRECT');
      });

      const formData = new FormData();
      formData.append('fullName', 'Test User');
      formData.append('email', 'test@test.com');
      formData.append('password', 'password123');
      formData.append('confirmPassword', 'password123');

      try {
        await registerAction({ error: undefined }, formData);
      } catch (e) {
        if ((e as Error).message !== 'NEXT_REDIRECT') throw e;
      }

      expect(redirect).toHaveBeenCalledWith('/login?registered=true');
    });
  });

  describe('prevState handling', () => {
    it('accepts previous state and returns new state', async () => {
      const prevState = { error: 'Previous error' };
      const formData = new FormData();

      const result = await registerAction(prevState, formData);

      expect(result).toHaveProperty('error');
    });
  });
});