const axios = require('axios');

const GITHUB_API_URL = 'https://api.github.com';

exports.analyzeGithubProfile = async (username) => {
  try {
    const headers = {};
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `token ${process.env.GITHUB_TOKEN}`;
    }

    // Get user profile
    const userResponse = await axios.get(`${GITHUB_API_URL}/users/${username}`, { headers });
    const user = userResponse.data;

    // Get user repositories
    const reposResponse = await axios.get(`${GITHUB_API_URL}/users/${username}/repos`, {
      headers,
      params: {
        per_page: 100,
        sort: 'updated'
      }
    });
    const repos = reposResponse.data;

    // Calculate metrics
    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
    const publicRepos = user.public_repos;
    const followers = user.followers;

    // Get languages used
    const languages = {};
    repos.forEach(repo => {
      if (repo.language) {
        languages[repo.language] = (languages[repo.language] || 0) + 1;
      }
    });

    // Calculate a simple score (0-100)
    let score = 0;
    score += Math.min(publicRepos * 2, 30); // Max 30 points for repos
    score += Math.min(totalStars * 0.5, 25); // Max 25 points for stars
    score += Math.min(followers * 0.3, 20); // Max 20 points for followers
    score += Math.min(totalForks * 0.5, 15); // Max 15 points for forks
    score += Math.min(Object.keys(languages).length * 2, 10); // Max 10 points for language diversity

    score = Math.min(Math.round(score), 100);

    // Get recent activity (commits)
    let recentCommits = 0;
    try {
      const eventsResponse = await axios.get(`${GITHUB_API_URL}/users/${username}/events/public`, {
        headers,
        params: { per_page: 100 }
      });
      const events = eventsResponse.data;
      recentCommits = events.filter(e => e.type === 'PushEvent').length;
    } catch (error) {
      console.log('Could not fetch events');
    }

    return {
      username,
      name: user.name,
      bio: user.bio,
      company: user.company,
      location: user.location,
      blog: user.blog,
      publicRepos,
      followers,
      following: user.following,
      totalStars,
      totalForks,
      languages: Object.keys(languages).sort((a, b) => languages[b] - languages[a]),
      topRepositories: repos
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 5)
        .map(repo => ({
          name: repo.name,
          description: repo.description,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          language: repo.language,
          url: repo.html_url
        })),
      recentCommits,
      score,
      profileUrl: user.html_url,
      avatarUrl: user.avatar_url,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    };
  } catch (error) {
    console.error('GitHub API error:', error.message);
    return {
      username,
      error: error.message,
      score: 0,
      publicRepos: 0,
      followers: 0,
      totalStars: 0,
      languages: [],
      topRepositories: []
    };
  }
};
