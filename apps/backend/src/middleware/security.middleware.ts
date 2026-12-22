import type { RequestHandler } from 'express';
import helmet from 'helmet';

// The API only returns JSON, so its CSP blocks everything. The web app's CSP lives in vercel.json.
const apiHelmet = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] },
  },
  crossOriginResourcePolicy: { policy: 'same-origin' },
  referrerPolicy: { policy: 'no-referrer' },
  strictTransportSecurity: { maxAge: 63_072_000, includeSubDomains: true, preload: true },
});

const privateResponses: RequestHandler = (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  next();
};

export const security: RequestHandler[] = [apiHelmet, privateResponses];
