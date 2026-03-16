import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/headers', () => ({
  cookies: vi.fn(),
}));

import { cookies } from 'next/headers';
import { updateNoteAction } from '@/app/(dashboard)/action/notes/update-note';

describe('updateNoteAction', () => {
  const mockFetch = vi.fn();
  const noteId = 'note-123';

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
      formData.append('content', 'Updated content');

      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.error).toBe('Tiêu đề là bắt buộc');
      expect(result.success).toBe(false);
    });

    it('returns error when title is only whitespace', async () => {
      const formData = new FormData();
      formData.append('title', '   ');
      formData.append('content', 'Updated content');

      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.error).toBe('Tiêu đề là bắt buộc');
      expect(result.success).toBe(false);
    });

    it('accepts title with valid content', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
      });

      const formData = new FormData();
      formData.append('title', 'Valid Title');
      formData.append('content', 'Content');

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.success).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts empty content', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
      });

      const formData = new FormData();
      formData.append('title', 'Valid Title');
      formData.append('content', '');

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.success).toBe(true);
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

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.error).toBe('Vui lòng đăng nhập');
      expect(result.success).toBe(false);
    });

    it('returns error when token is empty string', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: '' }),
      } as any);

      const formData = new FormData();
      formData.append('title', 'Test Note');
      formData.append('content', 'Content');

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.error).toBe('Vui lòng đăng nhập');
      expect(result.success).toBe(false);
    });
  });

  describe('API integration', () => {
    it('calls API with correct note ID, data, and token', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'my-jwt-token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
      });

      const formData = new FormData();
      formData.append('title', 'Updated Title');
      formData.append('content', 'Updated body content');

      await updateNoteAction('note-456', { error: undefined, success: undefined }, formData);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api/notes/note-456',
        expect.objectContaining({
          method: 'PUT',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer my-jwt-token',
          }),
          body: JSON.stringify({
            title: 'Updated Title',
            content: 'Updated body content',
          }),
        })
      );
    });

    it('returns success true when update succeeds', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
      });

      const formData = new FormData();
      formData.append('title', 'Updated Note');
      formData.append('content', 'Updated content');

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.success).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('returns error when API fails', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({ message: 'Note not found' }),
      });

      const formData = new FormData();
      formData.append('title', 'Test Note');
      formData.append('content', 'Content');

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.error).toBe('Note not found');
      expect(result.success).toBe(false);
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

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.error).toBe('Cập nhật thất bại');
      expect(result.success).toBe(false);
    });

    it('returns error on network failure', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockRejectedValue(new Error('Network error'));

      const formData = new FormData();
      formData.append('title', 'Test Note');
      formData.append('content', 'Content');

      const result = await updateNoteAction(noteId, { error: undefined, success: undefined }, formData);

      expect(result.error).toBe('Lỗi server');
      expect(result.success).toBe(false);
    });
  });

  describe('prevState handling', () => {
    it('accepts previous state with error and returns new state', async () => {
      vi.mocked(cookies).mockResolvedValue({
        get: vi.fn().mockReturnValue({ value: 'token' }),
      } as any);

      mockFetch.mockResolvedValue({
        ok: true,
      });

      const prevState = { error: 'Previous error', success: false };
      const formData = new FormData();
      formData.append('title', 'Test');
      formData.append('content', 'Content');

      const result = await updateNoteAction(noteId, prevState, formData);

      expect(result.success).toBe(true);
      expect(result.error).toBeUndefined();
    });
  });
});