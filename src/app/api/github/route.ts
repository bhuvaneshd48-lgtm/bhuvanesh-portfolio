import { NextResponse } from 'next/server';

const GITHUB_URL =
  'https://api.github.com/users/bhuvaneshd48-lgtm/repos?per_page=30&sort=updated';

interface GitHubRepo {
  name: string;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
  html_url: string;
}

function fallback(reason: string) {
  console.warn(`[github] Serving fallback: ${reason}`);
  return NextResponse.json(
    { totalRepos: 0, totalStars: 0, repos: [], fallback: true },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function GET() {
  try {
    const response = await fetch(GITHUB_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'bhuvanesh-portfolio',
      },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });

    // Rate limits arrive as 403 or 429; any non-OK status gets the same fallback.
    if (!response.ok) {
      return fallback(`GitHub responded with ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!Array.isArray(data)) {
      return fallback('unexpected response shape');
    }

    const repos = (data as GitHubRepo[]).map((repo) => ({
      name: repo.name,
      stars: repo.stargazers_count,
      language: repo.language,
      updatedAt: repo.updated_at,
      url: repo.html_url,
    }));

    return NextResponse.json({
      totalRepos: repos.length,
      totalStars: repos.reduce((sum, repo) => sum + repo.stars, 0),
      repos,
    });
  } catch (error) {
    return fallback(error instanceof Error ? error.message : 'request failed');
  }
}