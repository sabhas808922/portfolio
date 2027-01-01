import { portfolioConfig } from '@/config/portfolio';

const GH_BASE = 'https://api.github.com';

type Repo = { stargazers_count?: number; language?: string | null };

export async function GET() {
  // Fixed username only: this route may carry GITHUB_TOKEN, so it must not proxy arbitrary paths
  const username = encodeURIComponent(portfolioConfig.codingProfiles.github.username);

  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  // Optional: add a GitHub token to raise rate limit from 60 → 5000/hour
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`${GH_BASE}/users/${username}`, { headers, next: { revalidate: 3600 } }),
      fetch(`${GH_BASE}/users/${username}/repos?per_page=100&sort=updated`, { headers, next: { revalidate: 3600 } }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API responded with ${userRes.status}/${reposRes.status}`);
    }

    const user  = await userRes.json();
    const repos: Repo[] = await reposRes.json();

    // Aggregate stars across all repos
    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);

    // Top languages from repos (by count)
    const langMap: Record<string, number> = {};
    repos.forEach((r) => {
      if (r.language) langMap[r.language] = (langMap[r.language] ?? 0) + 1;
    });
    const topLanguages = Object.entries(langMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([lang]) => lang);

    return Response.json({
      username: user.login,
      name: user.name,
      bio: user.bio,
      avatar: user.avatar_url,
      company: user.company,
      location: user.location,
      blog: user.blog,
      publicRepos: user.public_repos,
      followers: user.followers,
      following: user.following,
      createdAt: user.created_at,
      totalStars,
      topLanguages,
    });
  } catch (err) {
    console.error('[GitHub API]', err);
    return Response.json({ error: 'GitHub stats are unavailable.' }, { status: 502 });
  }
}
