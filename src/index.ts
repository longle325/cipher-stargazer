import { Client, GatewayIntentBits } from 'discord.js';
import { config } from 'dotenv';
import * as cron from 'node-cron';
import { GitHubService } from './github';
import { DiscordService } from './discord';
import { StorageService } from './storage';

config();

const requiredEnvVars = ['TOKEN', 'CLIENT_ID', 'CHANNEL_ID', 'REPO_OWNER', 'GITHUB_REPO', 'GITHUB_TOKEN'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

class StarNotificationBot {
  private client: Client;
  private githubService: GitHubService;
  private discordService: DiscordService;
  private storageService: StorageService;

  constructor() {
    this.client = new Client({
      intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
    });

    this.githubService = new GitHubService(
      process.env.GITHUB_TOKEN!,
      process.env.REPO_OWNER!,
      process.env.GITHUB_REPO!
    );

    this.discordService = new DiscordService(this.client, process.env.CHANNEL_ID!);
    this.storageService = new StorageService();
  }

  async start() {
    try {
      await this.client.login(process.env.TOKEN);
      console.log('Discord bot logged in successfully');

      await this.storageService.initialize();
      console.log('Storage service initialized');

      await this.performInitialStarCheck();

      this.startPeriodicChecks();
      console.log('Started periodic star checks');

    } catch (error) {
      console.error('Failed to start bot:', error);
      process.exit(1);
    }
  }

  private async performInitialStarCheck() {
    try {
      console.log('Performing initial star check...');
      const currentStargazers = await this.githubService.getStargazers();
      await this.storageService.setKnownStargazers(currentStargazers.map(s => s.login));
      console.log(`Initialized with ${currentStargazers.length} existing stargazers`);
    } catch (error) {
      console.error('Failed to perform initial star check:', error);
    }
  }

  private startPeriodicChecks() {
    cron.schedule('*/1 * * * *', async () => {
      try {
        console.log('Checking for new stars...');
        await this.checkForNewStars();
      } catch (error) {
        console.error('Error during star check:', error);
      }
    });
  }

  private async checkForNewStars() {
    try {
      const currentStargazers = await this.githubService.getStargazers();
      const knownStargazers = await this.storageService.getKnownStargazers();
      
      const newStargazers = currentStargazers.filter(
        stargazer => !knownStargazers.includes(stargazer.login)
      );

      if (newStargazers.length > 0) {
        console.log(`Found ${newStargazers.length} new stargazer(s)`);
        
        for (const stargazer of newStargazers) {
          await this.discordService.sendStarNotification(stargazer);
        }

        await this.storageService.setKnownStargazers(currentStargazers.map(s => s.login));
      } else {
        console.log('No new stargazers found');
      }
    } catch (error) {
      console.error('Error checking for new stars:', error);
    }
  }
}

const bot = new StarNotificationBot();

process.on('SIGINT', () => {
  console.log('Shutting down gracefully...');
  process.exit(0);
});

bot.start().catch(console.error);