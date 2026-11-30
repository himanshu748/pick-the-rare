import type { MiddlewareHandler } from 'hono';

export const moderatorLog: MiddlewareHandler = async (c, next) => {
  const action = c.req.path.split('/').filter(Boolean).pop() ?? 'unknown';
  try {
    await next();
    const outcome = c.res.status >= 500 ? 'failed' : c.res.status >= 400 ? 'rejected' : 'success';
    console.log(`moderator action=${action} outcome=${outcome}`);
  } catch (error) {
    console.log(`moderator action=${action} outcome=error`);
    throw error;
  }
};
