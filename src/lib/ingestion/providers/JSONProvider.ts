import { IDataProvider } from './Provider';
import * as fs from 'fs/promises';
import * as path from 'path';

export class JSONProvider implements IDataProvider {
  constructor(private readonly filePath: string) {}

  async fetch(): Promise<any[]> {
    try {
      const fullPath = path.resolve(process.cwd(), this.filePath);
      const fileData = await fs.readFile(fullPath, 'utf8');
      const parsed = JSON.parse(fileData);

      if (!Array.isArray(parsed)) {
        throw new Error('JSONProvider expects the root element to be an array.');
      }

      return parsed;
    } catch (error) {
      console.error(`[JSONProvider] Failed to read or parse file at ${this.filePath}:`, error);
      throw error;
    }
  }
}
