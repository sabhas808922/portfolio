import { NextRequest } from 'next/server';
import { portfolioConfig } from '@/config/portfolio';

const CF_BASE = 'https://codeforces.com/api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const handle = searchParams.get('handle') ?? portfolioConfig.codingProfiles.codeforces.handle;

  try {
    const [userRes, ratingRes] = await Promise.all([
      fetch(`${CF_BASE}/user.info?handles=${handle}`, {
        next: { revalidate: 3600 },
      }),
      fetch(`${CF_BASE}/user.rating?handle=${handle}`, {
        next: { revalidate: 3600 },
      }),
    ]);

    if (!userRes.ok) throw new Error(`CF API responded with ${userRes.status}`);

    const userJson  = await userRes.json();
    const ratingJson = ratingRes.ok ? await ratingRes.json() : null;

    if (userJson.status !== 'OK') {
      return Response.json(
        { error: userJson.comment ?? 'User not found', fallback: portfolioConfig.codingProfiles.codeforces.fallback },
        { status: 404 }
      );
    }

    const user = userJson.result[0];
    const contests = ratingJson?.result?.length ?? 0;

    // Codeforces rank colors
    const rankColors: Record<string, string> = {
      newbie:          '#808080',
      pupil:           '#008000',
      specialist:      '#03a89e',
      expert:          '#0000ff',
      'candidate master': '#aa00aa',
      master:          '#ff8c00',
      'international master': '#ff8c00',
      grandmaster:     '#ff0000',
      'international grandmaster': '#ff0000',
      'legendary grandmaster':    '#ff0000',
    };

    const rank = (user.rank ?? 'Unrated').toLowerCase();

    return Response.json({
      handle: user.handle,
      avatar: user.avatar ? user.avatar.replace('http:', 'https:') : null,
      firstName: user.firstName,
      lastName: user.lastName,
      country: user.country,
      organization: user.organization,
      rating: user.rating ?? 0,
      maxRating: user.maxRating ?? 0,
      rank: user.rank ?? 'Unrated',
      maxRank: user.maxRank ?? 'Unrated',
      rankColor: rankColors[rank] ?? '#808080',
      contribution: user.contribution ?? 0,
      friendOfCount: user.friendOfCount ?? 0,
      contests,
    });
  } catch (err) {
    console.error('[Codeforces API]', err);
    return Response.json(
      { ...portfolioConfig.codingProfiles.codeforces.fallback, fallbackUsed: true },
      { status: 200 }
    );
  }
}
