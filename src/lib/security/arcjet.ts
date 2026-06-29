import arcjet, { detectBot, shield, fixedWindow } from '@arcjet/next';

// Configure Arcjet for API security, bot protection, and rate limiting
export const aj = arcjet({
  // Use a dummy key if env var is missing during build
  key: process.env.ARCJET_KEY || 'ajkey_dummy',
  rules: [
    // Defend against common attacks (SQLi, XSS, etc.)
    shield({ mode: 'LIVE' }),

    // Block most automated clients/bots, allow search engines
    detectBot({
      mode: 'LIVE',
      allow: [
        'CATEGORY:SEARCH_ENGINE', // Google, Bing, etc.
        'CATEGORY:PREVIEW', // Link previews
        'CATEGORY:MONITOR', // Uptime monitoring
      ],
    }),

    // Global rate limiting for API routes
    fixedWindow({
      mode: 'LIVE',
      window: '60s',
      max: 100, // Max 100 requests per IP per minute
    }),
  ],
});
