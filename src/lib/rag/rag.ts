import { extractRawText } from "mammoth";
import { PDFParse } from "pdf-parse";

export async function extractText(
  buffer: ArrayBuffer,
  fileType: string
): Promise<string> {
  const mimeToExtension: Record<string, string> = {
    "application/pdf": "pdf",
    "text/plain": "txt",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      "docx",
  };

  const extension = mimeToExtension[fileType];

  if (!extension) {
    throw new Error(`Unsupported file type: ${fileType}`);
  }

  const bufferNode = Buffer.from(buffer);

  switch (extension) {
    case "pdf": {
      const parser = new PDFParse(bufferNode);
      const result = await parser.getText();
      return result.text;
    }
    case "txt": {
      return bufferNode.toString("utf-8");
    }
    case "docx": {
      const result = await extractRawText({ buffer: bufferNode });
      return result.value;
    }
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

export interface ChunkOptions {
  chunkSize?: number;
  overlap?: number;
}

export function chunkText(
  text: string,
  options: ChunkOptions = {}
): string[] {
  const chunkSize = options.chunkSize ?? 1000;
  const overlap = options.overlap ?? 200;

  if (!text || text.trim().length === 0) {
    return [];
  }

  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let currentChunk = "";

  for (const sentence of sentences) {
    if (currentChunk.length + sentence.length <= chunkSize) {
      currentChunk += (currentChunk ? " " : "") + sentence;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
      }

      const overlapText = currentChunk.slice(-overlap);
      currentChunk = overlapText + (overlapText ? " " : "") + sentence;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}
