import { Client, EmbedBuilder, TextChannel } from 'discord.js';
import { Stargazer } from './github';

export class DiscordService {
  private client: Client;
  private channelId: string;

  constructor(client: Client, channelId: string) {
    this.client = client;
    this.channelId = channelId;
  }

  async sendStarNotification(stargazer: Stargazer) {
    try {
      const channel = await this.client.channels.fetch(this.channelId) as TextChannel;
      
      if (!channel) {
        console.error('Channel not found');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor('#FFD700')
        .setTitle('🌟  New Star on **cipher**')
        .setDescription(`Huge thanks to **[${stargazer.login}](https://github.com/${stargazer.login})** for starring our repo!`)
        .setThumbnail(stargazer.avatar_url)
        .setFooter({
          text: `Repository: ${process.env.REPO_OWNER}/${process.env.GITHUB_REPO}`,
          iconURL: 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png'
        });

      await channel.send({ embeds: [embed] });
      console.log(`Sent star notification for ${stargazer.login}`);

    } catch (error) {
      console.error('Error sending Discord notification:', error);
    }
  }

  async sendStatusMessage(message: string) {
    try {
      const channel = await this.client.channels.fetch(this.channelId) as TextChannel;
      
      if (!channel) {
        console.error('Channel not found');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle('🤖 Bot Status')
        .setDescription(message)
        .setTimestamp();

      await channel.send({ embeds: [embed] });
      console.log('Sent status message to Discord');

    } catch (error) {
      console.error('Error sending status message:', error);
    }
  }

  async sendErrorMessage(error: string) {
    try {
      const channel = await this.client.channels.fetch(this.channelId) as TextChannel;
      
      if (!channel) {
        console.error('Channel not found');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('❌ Error')
        .setDescription(error)
        .setTimestamp();

      await channel.send({ embeds: [embed] });
      console.log('Sent error message to Discord');

    } catch (error) {
      console.error('Error sending error message:', error);
    }
  }
}