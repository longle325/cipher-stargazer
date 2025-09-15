# Discord GitHub Star Notification Bot

A Discord bot that monitors a GitHub repository and sends notifications to a Discord channel whenever someone stars the repository.

## Features

- 🌟 Real-time star notifications with rich Discord embeds
- 📊 Shows stargazer details, avatar, and total star count
- 🔄 Periodic polling (every 5 minutes) to check for new stars
- 💾 Persistent storage to avoid duplicate notifications
- 🐳 Docker containerized for easy deployment
- 🛡️ Rate limit handling for GitHub API
- 📋 Comprehensive error handling and logging

## Prerequisites

- Docker and Docker Compose installed
- Discord Bot Token and Channel ID
- GitHub Personal Access Token with `public_repo` scope

## Quick Start

1. **Clone and navigate to the project directory**
   ```bash
   cd /Users/longle/discord-bot
   ```

2. **Ensure your `.env` file is properly configured** (already done)
   ```
   TOKEN=your_discord_bot_token
   CLIENT_ID=your_discord_client_id
   CHANNEL_ID=your_discord_channel_id
   REPO_OWNER=campfirein
   GITHUB_REPO=cipher
   GITHUB_TOKEN=your_github_token
   ```

3. **Build and run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

4. **Check the logs**
   ```bash
   docker-compose logs -f discord-github-star-bot
   ```

## Development Setup

If you want to run locally for development:

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Build the project**
   ```bash
   npm run build
   ```

3. **Run in development mode**
   ```bash
   npm run dev
   ```

## Project Structure

```
discord-bot/
├── src/
│   ├── index.ts          # Main bot entry point
│   ├── github.ts         # GitHub API service
│   ├── discord.ts        # Discord messaging service
│   └── storage.ts        # Data persistence layer
├── data/                 # Persistent data storage (created automatically)
├── Dockerfile           # Container configuration
├── docker-compose.yml   # Deployment configuration
├── package.json         # Node.js dependencies
├── tsconfig.json        # TypeScript configuration
└── .env                 # Environment variables
```

## Configuration

### Environment Variables

- `TOKEN`: Discord bot token
- `CLIENT_ID`: Discord application client ID
- `CHANNEL_ID`: Discord channel ID where notifications will be sent
- `REPO_OWNER`: GitHub repository owner
- `GITHUB_REPO`: GitHub repository name
- `GITHUB_TOKEN`: GitHub Personal Access Token

### Bot Behavior

- **Polling Interval**: Checks for new stars every 5 minutes
- **Data Persistence**: Stores known stargazers in `data/stargazers.json`
- **Initial Setup**: On first run, loads existing stargazers to prevent spam

## Docker Commands

```bash
# Build and start the bot
docker-compose up -d

# View logs
docker-compose logs -f discord-github-star-bot

# Stop the bot
docker-compose down

# Rebuild after code changes
docker-compose up -d --build

# View bot status
docker-compose ps
```

## Monitoring

The bot includes:
- Health checks every 30 seconds
- Comprehensive logging
- Automatic restart on failure
- Log rotation (max 10MB, 3 files)

## Troubleshooting

1. **Bot not starting**: Check environment variables in `.env`
2. **No notifications**: Verify GitHub token permissions and bot permissions in Discord
3. **Rate limit errors**: GitHub API has rate limits; the bot handles these gracefully
4. **Channel not found**: Ensure the bot has access to the specified Discord channel

## API Rate Limits

- GitHub API: 5,000 requests per hour for authenticated requests
- The bot checks every 5 minutes, well within limits
- Rate limit errors are handled gracefully with retry logic