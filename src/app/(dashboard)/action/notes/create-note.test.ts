import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/headers', () => ({
  cookies: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}));

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createNoteAction } from '@/app/(dashboard)/action/notes/create-note';

describe('createNoteAction', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    delete process.env.API_URL;
    process.env.API_URL = 'http://test-api';
  });

  describe('input validation', () => {
    it('returns error when title is empty', async () => {
      const formData = new FormData();
      formData.append('title', '');
      formData.append('content', 'Some content');

      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      const result = await createNoteAction({ error: undefined }, formData);

      expect(result.error).toBe('Tiêu đề là bắt buộc');
    });

    it('returns error when title is only whitespace', async () => {
      const formData = new FormData();
      formData.append('title', '   ');
      formData.append('content', 'Some content');

      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      const result = await createNoteAction({ error: undefined }, formData);

      expect(result.error).toBe('Tiêu đề là bắt buộc');
    });

    it('accepts title with valid content', async () => {
      const mockCookieStore = {
        get: vi.fn().mockReturnValue({ value: 'valid-token' }),
      };
      vi.mocked(cookies).mockResolvedValue(mockCookieStore as any);

      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ id: 'note-1' }),
      });

      vi.mocked(redirect).mockImplementation(() => {
        throw new Error('NEXT_REDIRECT');
      });

      const formData = new FormData();
      formData.append('title', 'My Note Title');
      formData.append('content', 'Note content');

      try {
        await createNoteAction({ error: undefined }, formData);
      } catch (e) {
        if ((e as Error).message !== 'NEXT_REDIRECT') throw e;
      }

      expect(mockFetch).toHaveBeenCalled();
    });
  });

  describe('authentication', () => {
    it('returns error when no access token', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue(undefined),
      } as any);

      const formData = new FormData();
      formData.append('title', 'Test Note');
      formData.append('content', 'Content');

      const result = await createNoteAction({ error: undefined }, formData);

      expect(result.error).toBe('Vui lòng đăng nhập');
    });

    it('returns error when token is empty', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: '' }),
      } as any);

      const formData = new FormData();
      formData.append('title', 'Test Note');
      formData.append('content', 'Content');

      const result = await createNoteAction({ error: undefined }, formData);

      expect(result.error).toBe('Vui lòng đăng nhập');
    });
  });

  describe('API integration', () => {
    it('calls API with correct data and token', async () => {
      const mockCookieStore = {
        get: vi.fn().mockReturnValue({ value: 'my-jwt-token' }),
      };
      vi.mocked(cookies).mockResolvedValue(mockCookieStore as any);

      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ id: 'note-id-123' }),
      });

      vi.mocked(redirect).mockImplementation(() => {
        throw new Error('NEXT_REDIRECT');
      });

      const formData = new FormData();
      formData.append('title', 'Test Note');
      formData.append('content', 'Note body content');

      try {
        await createNoteAction({ error: undefined }, formData);
      } catch (e) {
        if ((e as Error).message !== 'NEXT_REDIRECT') throw e;
      }

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api/notes',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer my-jwt-token',
          }),
          body: JSON.stringify({
            title: 'Test Note',
            content: 'Note body content',
          }),
        })
      );
    });

    it('returns error when API fails', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({ message: 'Note creation failed' }),
      });

      const formData = new FormData();
      formData.append('title', 'Test Note');
      formData.append('content', 'Content');

      const result = await createNoteAction({ error: undefined }, formData);

      expect(result.error).toBe('Note creation failed');
    });

    it('returns generic error when API fails without message', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({}),
      });

      const formData = new FormData();
      formData.append('title', 'Test Note');
      formData.append('content', 'Content');

      const result = await createNoteAction({ error: undefined }, formData);

      expect(result.error).toBe('Tạo ghi chú thất bại');
    });

    it('returns error on network failure', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockRejectedValue(new Error('Network error'));

      const formData = new FormData();
      formData.append('title', 'Test Note');
      formData.append('content', 'Content');

      const result = await createNoteAction({ error: undefined }, formData);

      expect(result.error).toBe('Lỗi server');
    });
  });

  describe('redirect on success', () => {
    it('redirects to note page after creation', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ id: 'new-note-id' }),
      });

      vi.mocked(redirect).mockImplementation(() => {
        throw new Error('NEXT_REDIRECT');
      });

      const formData = new FormData();
      formData.append('title', 'New Note');
      formData.append('content', 'Content');

      try {
        await createNoteAction({ error: undefined }, formData);
      } catch (e) {
        if ((e as Error).message !== 'NEXT_REDIRECT') throw e;
      }

      expect(redirect).toHaveBeenCalledWith('/notes/new-note-id');
    });
  });
});