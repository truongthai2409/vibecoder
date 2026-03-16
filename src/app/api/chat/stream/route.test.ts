import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '@/app/api/chat/stream/route';

vi.mock('@/lib/session', () => ({
  getSession: vi.fn(),
}));

vi.mock('@/lib/ai', () => ({
  getOpenAiEmbedding: vi.fn(),
  searchKnowledge: vi.fn(),
}));

import { getSession } from '@/lib/session/session';
import { getOpenAiEmbedding, searchKnowledge } from '@/lib/ai/ai';

describe('GET /api/chat/stream', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 400 when question parameter is missing', async () => {
    const request = new Request('http://localhost/api/chat/stream');
    const response = await GET(request);
    
    expect(response.status).toBe(400);
    const text = await response.text();
    expect(text).toBe('Missing question parameter');
  });

  it('returns 401 when session is not present', async () => {
    vi.mocked(getSession).mockResolvedValue(null);
    
    const request = new Request('http://localhost/api/chat/stream?question=test');
    const response = await GET(request);
    
    expect(response.status).toBe(401);
    const text = await response.text();
    expect(text).toBe('Unauthorized');
  });

  it('returns error in SSE when embedding fails', async () => {
    vi.mocked(getSession).mockResolvedValue({ id: 'user-1', email: 'test@test.com' });
    vi.mocked(getOpenAiEmbedding).mockResolvedValue(undefined);
    
    const request = new Request('http://localhost/api/chat/stream?question=test');
    const response = await GET(request);
    
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/event-stream');
    
    const text = await response.text();
    const data = JSON.parse(text.replace('data: ', ''));
    expect(data.error).toBe('Failed to process question');
  });

  it('returns error in SSE when OpenAI API fails', async () => {
    vi.mocked(getSession).mockResolvedValue({ id: 'user-1', email: 'test@test.com' });
    vi.mocked(getOpenAiEmbedding).mockResolvedValue([0.1, 0.2, 0.3]);
    vi.mocked(searchKnowledge).mockResolvedValue([]);
    
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      body: null,
    });
    vi.stubGlobal('fetch', mockFetch);
    
    const request = new Request('http://localhost/api/chat/stream?question=test');
    const response = await GET(request);
    
    expect(response.status).toBe(200);
    const text = await response.text();
    const data = JSON.parse(text.replace('data: ', ''));
    expect(data.error).toBe('Failed to get response from AI');
  });

  it('handles empty knowledge results gracefully', async () => {
    vi.mocked(getSession).mockResolvedValue({ id: 'user-1', email: 'test@test.com' });
    vi.mocked(getOpenAiEmbedding).mockResolvedValue([0.1, 0.2, 0.3]);
    vi.mocked(searchKnowledge).mockResolvedValue([]);
    
    const mockResponse = {
      ok: true,
      body: {
        getReader: () => ({
          read: vi.fn().mockResolvedValueOnce({
            done: true,
            value: undefined,
          }),
        }),
      },
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse));
    
    const request = new Request('http://localhost/api/chat/stream?question=test');
    const response = await GET(request);
    
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/event-stream');
    expect(response.headers.get('Cache-Control')).toBe('no-cache');
    expect(response.headers.get('Connection')).toBe('keep-alive');
  });

  it('returns error in SSE when stream reader is null', async () => {
    vi.mocked(getSession).mockResolvedValue({ id: 'user-1', email: 'test@test.com' });
    vi.mocked(getOpenAiEmbedding).mockResolvedValue([0.1, 0.2, 0.3]);
    vi.mocked(searchKnowledge).mockResolvedValue([{ id: '1', title: 'Test', snippet: 'Content' }]);
    
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      body: null,
    });
    vi.stubGlobal('fetch', mockFetch);
    
    const request = new Request('http://localhost/api/chat/stream?question=test');
    const response = await GET(request);
    
    expect(response.status).toBe(200);
    const text = await response.text();
    const data = JSON.parse(text.replace('data: ', ''));
    expect(data.error).toBe('Failed to read response');
  });

  it('handles exceptions gracefully from searchKnowledge', async () => {
    vi.mocked(getSession).mockResolvedValue({ id: 'user-1', email: 'test@test.com' });
    vi.mocked(getOpenAiEmbedding).mockResolvedValue([0.1, 0.2, 0.3]);
    vi.mocked(searchKnowledge).mockRejectedValue(new Error('Database error'));
    
    const request = new Request('http://localhost/api/chat/stream?question=test');
    const response = await GET(request);
    
    expect(response.status).toBe(200);
    const text = await response.text();
    const data = JSON.parse(text.replace('data: ', ''));
    expect(data.error).toBe('An error occurred');
  });
});
