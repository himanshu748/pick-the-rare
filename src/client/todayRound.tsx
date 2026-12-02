import { context, navigateTo } from '@devvit/web/client';
import { useEffect, useState } from 'react';

const feed = 'https://www.reddit.com/r/pick_the_rare_dev/new/';
const inCommunity = context?.subredditName?.toLowerCase() === 'pick_the_rare_dev';

export function TodayRound() {
  const [post, setPost] = useState<string | null>(null);
  useEffect(() => {
    if (!inCommunity) return;
    const controller = new AbortController();
    void fetch('/api/today', { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(3000)]) })
      .then(async response => {
        if (!response.ok) return;
        const { postId } = await response.json();
        if (typeof postId === 'string' && /^t3_[a-z0-9]+$/i.test(postId) && postId !== context.postId) {
          setPost(postId.slice(3));
        }
      }).catch(() => {});
    return () => controller.abort();
  }, []);
  if (!inCommunity) return null;
  return <button className="primary" type="button" onClick={() => navigateTo(post ? `https://www.reddit.com/r/pick_the_rare_dev/comments/${post}/` : feed)}>
    {post ? "Vote in today's round" : 'Browse daily rounds'}
  </button>;
}
