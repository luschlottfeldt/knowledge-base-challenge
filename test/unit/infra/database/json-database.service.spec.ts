import { JsonDatabaseService } from '../../../../src/infra/database/json-database.service';
import { promises as fs } from 'fs';
import * as path from 'path';

jest.mock('fs', () => ({
  promises: {
    access: jest.fn(),
    mkdir: jest.fn(),
    readFile: jest.fn(),
    writeFile: jest.fn(),
  },
}));

jest.mock('path');

describe('JsonDatabaseService', () => {
  let service: JsonDatabaseService;
  const mockFs = fs as jest.Mocked<typeof fs>;
  const mockPath = path as jest.Mocked<typeof path>;

  beforeEach(() => {
    jest.clearAllMocks();

    mockPath.join.mockImplementation((...paths) => paths.join('/'));

    (process as any).cwd = jest.fn().mockReturnValue('/test/project');

    service = new JsonDatabaseService();
  });

  describe('constructor', () => {
    it('should ensure data directory exists during construction', () => {
      expect(mockPath.join).toHaveBeenCalledWith('/test/project', 'data');
    });
  });

  describe('read', () => {
    it('should read and parse JSON file successfully', async () => {
      const mockData = [
        { id: '1', name: 'Test' },
        { id: '2', name: 'Test2' },
      ];
      const jsonString = JSON.stringify(mockData);

      mockPath.join.mockReturnValue('/test/project/data/users.json');
      mockFs.readFile.mockResolvedValue(jsonString);

      const result = await service.read('users');

      expect(mockPath.join).toHaveBeenCalledWith(
        '/test/project/data',
        'users.json',
      );
      expect(mockFs.readFile).toHaveBeenCalledWith(
        '/test/project/data/users.json',
        'utf8',
      );
      expect(result).toEqual(mockData);
    });

    it('should return empty array when file does not exist', async () => {
      mockPath.join.mockReturnValue('/test/project/data/users.json');
      mockFs.readFile.mockRejectedValue(new Error('File not found'));

      const result = await service.read('users');

      expect(result).toEqual([]);
    });

    it('should return empty array when file contains invalid JSON', async () => {
      mockPath.join.mockReturnValue('/test/project/data/users.json');
      mockFs.readFile.mockResolvedValue('invalid json');

      const result = await service.read('users');

      expect(result).toEqual([]);
    });

    it('should handle different collection names', async () => {
      const mockData = [{ id: 'topic-1', name: 'Topic' }];
      const jsonString = JSON.stringify(mockData);

      mockPath.join.mockReturnValue('/test/project/data/topics.json');
      mockFs.readFile.mockResolvedValue(jsonString);

      const result = await service.read('topics');

      expect(mockPath.join).toHaveBeenCalledWith(
        '/test/project/data',
        'topics.json',
      );
      expect(result).toEqual(mockData);
    });

    it('should handle empty file correctly', async () => {
      mockPath.join.mockReturnValue('/test/project/data/empty.json');
      mockFs.readFile.mockResolvedValue('[]');

      const result = await service.read('empty');

      expect(result).toEqual([]);
    });

    it('should preserve data types when parsing', async () => {
      const mockData = [
        {
          id: 'test-1',
          name: 'Test',
          count: 42,
          active: true,
          createdAt: '2024-01-01T10:00:00.000Z',
          metadata: { tags: ['tag1', 'tag2'] },
        },
      ];
      const jsonString = JSON.stringify(mockData);

      mockPath.join.mockReturnValue('/test/project/data/complex.json');
      mockFs.readFile.mockResolvedValue(jsonString);

      const result = await service.read('complex');

      expect(result).toEqual(mockData);
      expect(typeof result[0].count).toBe('number');
      expect(typeof result[0].active).toBe('boolean');
      expect(Array.isArray(result[0].metadata.tags)).toBe(true);
    });
  });

  describe('write', () => {
    it('should write data to JSON file successfully', async () => {
      const mockData = [
        { id: '1', name: 'Test' },
        { id: '2', name: 'Test2' },
      ];
      const expectedJson = JSON.stringify(mockData, null, 2);

      mockFs.access.mockResolvedValue();
      mockPath.join.mockReturnValue('/test/project/data/users.json');

      await service.write('users', mockData);

      expect(mockPath.join).toHaveBeenCalledWith(
        '/test/project/data',
        'users.json',
      );
      expect(mockFs.writeFile).toHaveBeenCalledWith(
        '/test/project/data/users.json',
        expectedJson,
      );
    });

    it('should ensure data directory exists before writing', async () => {
      const mockData = [{ id: '1', name: 'Test' }];

      mockFs.access.mockResolvedValue();
      mockPath.join.mockReturnValue('/test/project/data/users.json');

      await service.write('users', mockData);

      expect(mockFs.access).toHaveBeenCalledWith('/test/project/data');
    });

    it('should create data directory if it does not exist', async () => {
      const mockData = [{ id: '1', name: 'Test' }];

      mockFs.access.mockRejectedValue(new Error('Directory not found'));
      mockFs.mkdir.mockResolvedValue(undefined);
      mockPath.join.mockReturnValue('/test/project/data/users.json');

      await service.write('users', mockData);

      expect(mockFs.mkdir).toHaveBeenCalledWith('/test/project/data', {
        recursive: true,
      });
    });

    it('should handle empty data array', async () => {
      const mockData: any[] = [];
      const expectedJson = JSON.stringify(mockData, null, 2);

      mockFs.access.mockResolvedValue();
      mockPath.join.mockReturnValue('/test/project/data/empty.json');

      await service.write('empty', mockData);

      expect(mockFs.writeFile).toHaveBeenCalledWith(
        '/test/project/data/empty.json',
        expectedJson,
      );
    });

    it('should handle different collection names', async () => {
      const mockData = [{ id: 'resource-1', url: 'https://example.com' }];

      mockFs.access.mockResolvedValue();
      mockPath.join.mockReturnValue('/test/project/data/resources.json');

      await service.write('resources', mockData);

      expect(mockPath.join).toHaveBeenCalledWith(
        '/test/project/data',
        'resources.json',
      );
    });

    it('should format JSON with proper indentation', async () => {
      const mockData = [{ id: '1', nested: { prop: 'value' } }];
      const expectedJson = JSON.stringify(mockData, null, 2);

      mockFs.access.mockResolvedValue();

      await service.write('test', mockData);

      expect(mockFs.writeFile).toHaveBeenCalledWith(
        expect.any(String),
        expectedJson,
      );
      expect(expectedJson).toContain('  ');
    });

    it('should preserve complex data structures', async () => {
      const mockData = [
        {
          id: 'complex-1',
          metadata: {
            tags: ['tag1', 'tag2'],
            settings: { enabled: true, count: 5 },
          },
          dates: {
            created: '2024-01-01T10:00:00.000Z',
            updated: '2024-01-02T10:00:00.000Z',
          },
        },
      ];

      mockFs.access.mockResolvedValue();

      await service.write('complex', mockData);

      const writtenData = JSON.parse(
        (mockFs.writeFile as jest.Mock).mock.calls[0][1],
      );
      expect(writtenData).toEqual(mockData);
    });
  });

  describe('file path generation', () => {
    it('should generate correct file paths for different collections', async () => {
      mockFs.access.mockResolvedValue();

      await service.write('users', []);
      await service.write('topics', []);
      await service.write('resources', []);

      expect(mockPath.join).toHaveBeenCalledWith(
        '/test/project/data',
        'users.json',
      );
      expect(mockPath.join).toHaveBeenCalledWith(
        '/test/project/data',
        'topics.json',
      );
      expect(mockPath.join).toHaveBeenCalledWith(
        '/test/project/data',
        'resources.json',
      );
    });
  });
});
