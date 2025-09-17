import { Injectable } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';

@Injectable()
export class JsonDatabaseService {
  private readonly dataPath = path.join(process.cwd(), 'data');

  constructor() {
    void this.ensureDataDirectory();
  }

  private async ensureDataDirectory(): Promise<void> {
    try {
      await fs.access(this.dataPath);
    } catch {
      await fs.mkdir(this.dataPath, { recursive: true });
    }
  }

  private getFilePath(collection: string): string {
    return path.join(this.dataPath, `${collection}.json`);
  }

  async read<T>(collection: string): Promise<T[]> {
    const filePath = this.getFilePath(collection);

    try {
      const data = await fs.readFile(filePath, 'utf8');
      return JSON.parse(data) as T[];
    } catch {
      return [];
    }
  }

  async write<T>(collection: string, data: T[]): Promise<void> {
    await this.ensureDataDirectory();
    const filePath = this.getFilePath(collection);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  }
}
