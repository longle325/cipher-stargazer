import * as fs from 'fs/promises';
import * as path from 'path';

interface StorageData {
  knownStargazers: string[];
  lastChecked: string;
}

export class StorageService {
  private dataFile: string;
  private data: StorageData;

  constructor() {
    // Use a more persistent path for Replit
    const dataDir = process.env.REPL_SLUG ? '/tmp' : path.join(process.cwd(), 'data');
    this.dataFile = path.join(dataDir, 'stargazers.json');
    this.data = {
      knownStargazers: [],
      lastChecked: new Date().toISOString()
    };
  }

  async initialize() {
    try {
      const dataDir = path.dirname(this.dataFile);
      await fs.mkdir(dataDir, { recursive: true });

      try {
        const fileContent = await fs.readFile(this.dataFile, 'utf-8');
        this.data = JSON.parse(fileContent);
        console.log(`Loaded ${this.data.knownStargazers.length} known stargazers from storage`);
      } catch (error) {
        console.log('No existing data file found, starting fresh');
        await this.saveData();
      }
    } catch (error) {
      console.error('Error initializing storage:', error);
      throw error;
    }
  }

  async getKnownStargazers(): Promise<string[]> {
    return [...this.data.knownStargazers];
  }

  async setKnownStargazers(stargazers: string[]) {
    this.data.knownStargazers = [...stargazers];
    this.data.lastChecked = new Date().toISOString();
    await this.saveData();
  }

  async addKnownStargazer(username: string) {
    if (!this.data.knownStargazers.includes(username)) {
      this.data.knownStargazers.push(username);
      this.data.lastChecked = new Date().toISOString();
      await this.saveData();
    }
  }

  async getLastChecked(): Promise<Date> {
    return new Date(this.data.lastChecked);
  }

  private async saveData() {
    try {
      await fs.writeFile(this.dataFile, JSON.stringify(this.data, null, 2));
      console.log('Data saved to storage');
    } catch (error) {
      console.error('Error saving data:', error);
      throw error;
    }
  }

  async getStats() {
    return {
      totalKnownStargazers: this.data.knownStargazers.length,
      lastChecked: this.data.lastChecked
    };
  }
}