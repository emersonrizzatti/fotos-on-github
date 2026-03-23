import axios from 'axios';

export class GitHubService {
  private static get adminHeaders() {
    return {
      Authorization: `Bearer ${process.env.SUPER_ADMIN_PAT}`,
      Accept: 'application/vnd.github.v3+json',
    };
  }

  static async createRepository(name: string, description: string, isPrivate: boolean) {
    // 1. Create the repository
    const response = await axios.post(
      'https://api.github.com/user/repos',
      { name, description, private: isPrivate, auto_init: true },
      { headers: this.adminHeaders }
    );

    const owner = response.data.owner.login;
    const repoName = response.data.name;

    // 2. Add the 'fotos-on-git' topic
    await axios.put(
      `https://api.github.com/repos/${owner}/${repoName}/topics`,
      { names: ['fotos-on-git'] },
      { headers: this.adminHeaders }
    );

    return response.data;
  }

  static async listAdminRepositories() {
    const owner = process.env.SUPER_ADMIN_USERNAME;
    // We could use GraphQL, but REST is fine for this scope.
    // Fetch all repos by the authenticated user since the search api can be delayed
    const response = await axios.get(`https://api.github.com/user/repos?type=owner&per_page=100`, {
      headers: this.adminHeaders,
    });

    const allRepos = response.data;
    const filteredRepos = allRepos.filter((repo: any) => 
      repo.topics && repo.topics.includes('fotos-on-git')
    );

    // Fetch collaborators for each repo
    const reposWithCollabs = await Promise.all(
      filteredRepos.map(async (repo: any) => {
        try {
          const colResponse = await axios.get(
            `https://api.github.com/repos/${owner}/${repo.name}/collaborators`,
             { headers: this.adminHeaders }
          );
          return { ...repo, collaborators: colResponse.data };
        } catch (e) {
          return { ...repo, collaborators: [] };
        }
      })
    );

    return reposWithCollabs;
  }

  static async inviteCollaborator(owner: string, repo: string, username: string) {
    const response = await axios.put(
      `https://api.github.com/repos/${owner}/${repo}/collaborators/${username}`,
      { permission: 'push' },
      { headers: this.adminHeaders }
    );
    return response.data;
  }

  // --- USER METHODS ---

  private static userHeaders(accessToken: string) {
    return {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github.v3+json',
    };
  }

  static async listUserInvitations(accessToken: string) {
    const response = await axios.get('https://api.github.com/user/repository_invitations', {
      headers: this.userHeaders(accessToken)
    });
    return response.data;
  }

  static async acceptInvitation(accessToken: string, invitationId: string) {
    const response = await axios.patch(`https://api.github.com/user/repository_invitations/${invitationId}`, {}, {
      headers: this.userHeaders(accessToken)
    });
    return response.data;
  }

  static async listUserAccessibleRepos(accessToken: string) {
    const response = await axios.get('https://api.github.com/user/repos', {
      headers: this.userHeaders(accessToken)
    });
    
    // Filter out: only repos owned by SUPER_ADMIN_USERNAME and tagged with fotos-on-git
    const adminOwner = process.env.SUPER_ADMIN_USERNAME;
    const allRepos = response.data;
    
    return allRepos.filter((repo: any) => 
      repo.owner.login === adminOwner && 
      repo.topics && repo.topics.includes('fotos-on-git')
    );
  }

  static async getRepositoryTree(accessToken: string, owner: string, repo: string, branch: string = 'main') {
    const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`, {
      headers: this.userHeaders(accessToken)
    });
    return response.data;
  }
}
