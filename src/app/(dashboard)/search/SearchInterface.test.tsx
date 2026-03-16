import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { SearchInterface } from '@/app/(dashboard)/search/SearchInterface';

vi.mock('@/app/(dashboard)/action/search/search', () => ({
  searchAction: vi.fn(),
}));

vi.mock('react', async () => {
  const actual = await vi.importActual('react');
  return {
    ...actual,
    useActionState: vi.fn(),
  };
});

import { useActionState } from 'react';
import { searchAction } from '@/app/(dashboard)/action/search/search';

describe('SearchInterface', () => {
  const mockSearchAction = vi.mocked(searchAction);
  const mockUseActionState = vi.mocked(useActionState);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders search input and button', () => {
    mockUseActionState.mockReturnValue([
      { results: undefined, error: undefined },
      vi.fn(),
      false,
    ]);

    const { getByPlaceholderText, getByRole } = render(<SearchInterface />);

    expect(getByPlaceholderText(/search your knowledge base/i)).toBeInTheDocument();
    expect(getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  it('shows loading state when pending', () => {
    mockUseActionState.mockReturnValue([
      { results: undefined, error: undefined },
      vi.fn(),
      true,
    ]);

    const { getByRole, getByPlaceholderText } = render(<SearchInterface />);

    expect(getByRole('button', { name: /searching\.\.\./i })).toBeDisabled();
    expect(getByPlaceholderText(/search your knowledge base/i)).toBeDisabled();
  });

  it('displays error message when error is present', () => {
    mockUseActionState.mockReturnValue([
      { results: undefined, error: 'Failed to search' },
      vi.fn(),
      false,
    ]);

    const { getByText } = render(<SearchInterface />);

    expect(getByText(/failed to search/i)).toBeInTheDocument();
  });

  it('displays no results message when results are empty', () => {
    mockUseActionState.mockReturnValue([
      { results: [], error: undefined },
      vi.fn(),
      false,
    ]);

    const { getByText } = render(<SearchInterface />);

    expect(getByText(/no results found/i)).toBeInTheDocument();
    expect(getByText(/try different keywords/i)).toBeInTheDocument();
  });

  it('displays search results correctly', () => {
    const mockResults = [
      {
        id: '1',
        title: 'Test Document',
        snippet: 'This is a test snippet for the document',
        score: 0.95,
      },
      {
        id: '2',
        title: 'Another Document',
        snippet: 'Another test snippet',
        score: 0.85,
      },
    ];

    mockUseActionState.mockReturnValue([
      { results: mockResults, error: undefined },
      vi.fn(),
      false,
    ]);

    const { getByText } = render(<SearchInterface />);

    expect(getByText(/found 2 results/i)).toBeInTheDocument();
    expect(getByText('Test Document')).toBeInTheDocument();
    expect(getByText('Another Document')).toBeInTheDocument();
    expect(getByText('95% match')).toBeInTheDocument();
    expect(getByText('85% match')).toBeInTheDocument();
  });

  it('handles single result correctly (no plural)', () => {
    const mockResults = [
      {
        id: '1',
        title: 'Single Document',
        snippet: 'Single snippet',
        score: 0.9,
      },
    ];

    mockUseActionState.mockReturnValue([
      { results: mockResults, error: undefined },
      vi.fn(),
      false,
    ]);

    const { getByText } = render(<SearchInterface />);

    expect(getByText(/found 1 result/i)).toBeInTheDocument();
  });

  it('renders without score when not provided', () => {
    const mockResults = [
      {
        id: '1',
        title: 'Document without score',
        snippet: 'Snippet without score',
      },
    ];

    mockUseActionState.mockReturnValue([
      { results: mockResults, error: undefined },
      vi.fn(),
      false,
    ]);

    const { getByText, queryByText } = render(<SearchInterface />);

    expect(getByText('Document without score')).toBeInTheDocument();
    expect(queryByText(/% match/i)).not.toBeInTheDocument();
  });

  it('renders source URL when provided', () => {
    const mockResults = [
      {
        id: '1',
        title: 'Document with URL',
        snippet: 'Snippet',
        source_url: 'https://example.com/doc',
      },
    ];

    mockUseActionState.mockReturnValue([
      { results: mockResults, error: undefined },
      vi.fn(),
      false,
    ]);

    const { getByRole } = render(<SearchInterface />);

    const link = getByRole('link', { name: /view source/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', 'https://example.com/doc');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('does not render source link when URL is not provided', () => {
    const mockResults = [
      {
        id: '1',
        title: 'Document without URL',
        snippet: 'Snippet',
      },
    ];

    mockUseActionState.mockReturnValue([
      { results: mockResults, error: undefined },
      vi.fn(),
      false,
    ]);

    const { queryByRole } = render(<SearchInterface />);

    expect(queryByRole('link', { name: /view source/i })).not.toBeInTheDocument();
  });
});
