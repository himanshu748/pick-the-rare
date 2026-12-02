import { context, navigateTo } from '@devvit/web/client';
import { useEffect, useState } from 'react';

const feed = 'https://www.reddit.com/r/pick_the_rare_dev/new/';
const inCommunity = context?.subredditName?.toLowerCase() === 'pick_the_rare_dev';

export function TodayRound() {
  const [post, setPost] = useState<string | null>(null);
  useEffect(() => {
    if (!inCommunity) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    async function loadToday() {
      try {
        const response = await fetch('/api/today', { signal: controller.signal });
        if (!response.ok) return;
        const { postId } = await response.json();
        if (!controller.signal.aborted && typeof postId === 'string' && /^t3_[a-z0-9]+$/i.test(postId) && postId !== context.postId) {
          setPost(postId.slice(3));
        }
      } catch {
        // The archived result and subreddit feed remain available.
      } finally {
        clearTimeout(timeout);
      }
    }
    void loadToday();
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);
  if (!inCommunity) return null;
  return <button className="primary" type="button" onClick={() => navigateTo(post ? `https://www.reddit.com/r/pick_the_rare_dev/comments/${post}/` : feed)}>
    {post ? "Vote in today's round" : 'Browse daily rounds'}
  </button>;
}
