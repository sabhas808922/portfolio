import { portfolioConfig } from '@/config/portfolio';

const CF_BASE = 'https://codeforces.com/api';

export async function GET() {
  const handle = encodeURIComponent(portfolioConfig.codingProfiles.codeforces.handle);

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

    if (userJson.status !== 'OK') throw new Error(userJson.comment ?? 'User not found');

    const user = userJson.result[0];
    const contests = ratingJson?.result?.length;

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
      contribution: user.contribution ?? 0,
      friendOfCount: user.friendOfCount ?? 0,
      contests,
    });
  } catch (err) {
    console.error('[Codeforces API]', err);
    return Response.json({ error: 'Codeforces stats are unavailable.' }, { status: 502 });
  }
}
