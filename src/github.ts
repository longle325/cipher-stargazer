import { Octokit } from '@octokit/rest';

export interface Stargazer {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  starred_at?: string;
}

export class GitHubService {
  private octokit: Octokit;
  private owner: string;
  private repo: string;

  constructor(token: string, owner: string, repo: string) {
    this.octokit = new Octokit({
      auth: token,
    });
    this.owner = owner;
    this.repo = repo;
  }

  async getStargazers(): Promise<Stargazer[]> {
    try {
      const stargazers: Stargazer[] = [];
      let page = 1;
      const perPage = 100;

      while (true) {
        const response = await this.octokit.rest.activity.listStargazersForRepo({
          owner: this.owner,
          repo: this.repo,
          page,
          per_page: perPage,
          headers: {
            Accept: 'application/vnd.github.star+json'
          }
        });

        if (response.data.length === 0) {
          break;
        }

        const pageStargazers = response.data.map((item: any) => ({
          login: item.user.login,
          id: item.user.id,
          avatar_url: item.user.avatar_url,
          html_url: item.user.html_url,
          starred_at: item.starred_at
        }));

        stargazers.push(...pageStargazers);

        if (response.data.length < perPage) {
          break;
        }

        page++;
      }

      console.log(`Fetched ${stargazers.length} stargazers for ${this.owner}/${this.repo}`);
      return stargazers;

    } catch (error: any) {
      if (error.status === 403) {
        console.error('GitHub API rate limit exceeded. Retrying later...');
        throw new Error('Rate limit exceeded');
      } else if (error.status === 404) {
        console.error('Repository not found or access denied');
        throw new Error('Repository not found');
      } else {
        console.error('Error fetching stargazers:', error.message);
        throw error;
      }
    }
  }

  async getRepositoryInfo() {
    try {
      const response = await this.octokit.rest.repos.get({
        owner: this.owner,
        repo: this.repo
      });

      return {
        name: response.data.name,
        full_name: response.data.full_name,
        description: response.data.description,
        html_url: response.data.html_url,
        stargazers_count: response.data.stargazers_count,
        language: response.data.language
      };
    } catch (error: any) {
      console.error('Error fetching repository info:', error.message);
      throw error;
    }
  }
}