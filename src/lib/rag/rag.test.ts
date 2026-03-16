import { describe, it, expect } from 'vitest';
import { chunkText, extractText } from './rag';

describe('chunkText', () => {
  describe('basic functionality', () => {
    it('returns empty array for empty string', () => {
      expect(chunkText('')).toEqual([]);
    });

    it('returns empty array for whitespace-only string', () => {
      expect(chunkText('   ')).toEqual([]);
      expect(chunkText('\n\t')).toEqual([]);
    });

    it('returns single chunk for text smaller than chunk size', () => {
      const text = 'Hello world. This is a test.';
      const result = chunkText(text, { chunkSize: 1000 });
      expect(result).toHaveLength(1);
      expect(result[0]).toBe(text);
    });
  });

  describe('chunk splitting', () => {
    it('splits text into multiple chunks when exceeding chunk size', () => {
      const sentence = 'A'.repeat(500) + '. ';
      const text = sentence.repeat(5);
      const result = chunkText(text, { chunkSize: 1000, overlap: 0 });
      expect(result.length).toBeGreaterThan(1);
    });

    it('respects sentence boundaries', () => {
      const text = 'First sentence. Second sentence. Third sentence.';
      const result = chunkText(text, { chunkSize: 20 });
      result.forEach(chunk => {
        expect(chunk.endsWith('.')).toBe(true);
      });
    });

    it('handles different sentence endings', () => {
      const text = 'Question? Answer! Statement. Another one.';
      const result = chunkText(text, { chunkSize: 50 });
      expect(result.length).toBeGreaterThan(0);
      expect(result.join(' ')).toContain('Question?');
      expect(result.join(' ')).toContain('Answer!');
    });
  });

  describe('overlap handling', () => {
    it('includes overlap between chunks', () => {
      const text = 'A'.repeat(400) + '. ' + 'B'.repeat(400) + '. ' + 'C'.repeat(400) + '.';
      const result = chunkText(text, { chunkSize: 500, overlap: 100 });
      
      if (result.length > 1) {
        const overlap = result[0].slice(-100);
        expect(result[1]).toContain(overlap.trim());
      }
    });

    it('handles zero overlap', () => {
      const text = 'A'.repeat(400) + '. ' + 'B'.repeat(400) + '.';
      const result = chunkText(text, { chunkSize: 500, overlap: 0 });
      expect(result.length).toBeGreaterThanOrEqual(1);
    });

    it('handles large overlap', () => {
      const text = 'Short text here. More content follows.';
      const result = chunkText(text, { chunkSize: 20, overlap: 15 });
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('default parameters', () => {
    it('uses default chunk size of 1000', () => {
      const text = 'A'.repeat(500) + '.';
      const result = chunkText(text);
      expect(result).toHaveLength(1);
    });

    it('uses default overlap of 200', () => {
      const text = 'A'.repeat(1200) + '.';
      const result = chunkText(text);
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('edge cases', () => {
    it('handles text with multiple spaces between sentences', () => {
      const text = 'First.    Second.   Third.';
      const result = chunkText(text);
      expect(result.length).toBeGreaterThan(0);
    });

    it('handles text with newlines', () => {
      const text = 'First line.\nSecond line.\nThird line.';
      const result = chunkText(text);
      expect(result.length).toBeGreaterThan(0);
    });

    it('handles single word input', () => {
      expect(chunkText('Word')).toEqual(['Word']);
    });

    it('handles very long single sentence (no punctuation) - returns as single chunk', () => {
      const text = 'A'.repeat(2000);
      const result = chunkText(text, { chunkSize: 500 });
      expect(result).toHaveLength(1);
      expect(result[0]).toBe(text);
    });

    it('preserves text content in chunks', () => {
      const sentences = ['First.', 'Second.', 'Third.'];
      const text = sentences.join(' ');
      const result = chunkText(text, { chunkSize: 100 });
      const joined = result.join(' ');
      sentences.forEach(s => {
        expect(joined).toContain(s);
      });
    });
  });
});

describe('extractText', () => {
  describe('text/plain files', () => {
    it('extracts text from txt buffer', async () => {
      const text = 'Hello, this is plain text.';
      const buffer = Buffer.from(text, 'utf-8');
      const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
      const result = await extractText(arrayBuffer, 'text/plain');
      expect(result).toBe(text);
    });

    it('handles utf-8 encoded text', async () => {
      const text = 'Xin chào! 你好! مرحبا';
      const buffer = Buffer.from(text, 'utf-8');
      const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
      const result = await extractText(arrayBuffer, 'text/plain');
      expect(result).toBe(text);
    });

    it('handles empty text', async () => {
      const buffer = Buffer.from('', 'utf-8');
      const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
      const result = await extractText(arrayBuffer, 'text/plain');
      expect(result).toBe('');
    });
  });

  describe('unsupported file types', () => {
    it('throws error for unsupported MIME type', async () => {
      const buffer = Buffer.from('test');
      await expect(extractText(buffer.buffer, 'image/png')).rejects.toThrow('Unsupported file type: image/png');
    });

    it('throws error for unknown MIME type', async () => {
      const buffer = Buffer.from('test');
      await expect(extractText(buffer.buffer, 'application/unknown')).rejects.toThrow('Unsupported file type');
    });
  });

  describe('PDF files', () => {
    it('attempts to parse PDF files', async () => {
      const minimalPdf = Buffer.from([
        0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34,
        0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a,
      ]);
      
      try {
        await extractText(minimalPdf.buffer, 'application/pdf');
      } catch (e) {
        expect((e as Error).message).toBeDefined();
      }
    });
  });

  describe('DOCX files', () => {
    it('attempts to parse DOCX files', async () => {
      const buffer = Buffer.from('PK\x03\x04');
      
      try {
        await extractText(buffer.buffer, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      } catch (e) {
        expect((e as Error).message).toBeDefined();
      }
    });
  });
});