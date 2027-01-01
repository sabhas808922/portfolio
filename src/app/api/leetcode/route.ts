import { NextRequest } from 'next/server';
import { portfolioConfig } from '@/config/portfolio';

const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql';

const USER_STATS_QUERY = `
  query userPublicProfile($username: String!) {
    matchedUser(username: $username) {
      username
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      profile {
        reputation
        ranking
        realName
        userAvatar
        starRating
        aboutMe
        school
        websites
        countryName
        company
        jobTitle
      }
    }
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      totalParticipants
      topPercentage
    }
  }
`;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username') ?? portfolioConfig.codingProfiles.leetcode.username;

  try {
    const res = await fetch(LEETCODE_GRAPHQL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Referer': 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0 (compatible; portfolio-fetcher/1.0)',
      },
      body: JSON.stringify({ query: USER_STATS_QUERY, variables: { username } }),
      next: { revalidate: 3600 }, // cache 1 hour
    });

    if (!res.ok) throw new Error(`LeetCode API responded with ${res.status}`);

    const json = await res.json();
    const user = json?.data?.matchedUser;
    const contestInfo = json?.data?.userContestRanking;

    if (!user) {
      return Response.json(
        { error: 'User not found', fallback: portfolioConfig.codingProfiles.leetcode.fallback },
        { status: 404 }
      );
    }

    const acStats = user.submitStats?.acSubmissionNum ?? [];
    const totalSolved  = acStats.find((s: any) => s.difficulty === 'All')?.count     ?? 0;
    const easySolved   = acStats.find((s: any) => s.difficulty === 'Easy')?.count    ?? 0;
    const mediumSolved = acStats.find((s: any) => s.difficulty === 'Medium')?.count  ?? 0;
    const hardSolved   = acStats.find((s: any) => s.difficulty === 'Hard')?.count    ?? 0;

    return Response.json({
      username: user.username,
      avatar: user.profile?.userAvatar,
      realName: user.profile?.realName,
      ranking: user.profile?.ranking,
      solved: totalSolved,
      easy: easySolved,
      medium: mediumSolved,
      hard: hardSolved,
      contestRating: Math.round(contestInfo?.rating ?? 0),
      contestGlobalRank: contestInfo?.globalRanking,
      contestsAttended: contestInfo?.attendedContestsCount ?? 0,
      topPercentage: contestInfo?.topPercentage,
    });
  } catch (err) {
    console.error('[LeetCode API]', err);
    // Return fallback so the UI still renders
    return Response.json(
      { ...portfolioConfig.codingProfiles.leetcode.fallback, fallbackUsed: true },
      { status: 200 }
    );
  }
}
