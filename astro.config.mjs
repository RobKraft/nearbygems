import { defineConfig } from 'astro/config';

// Deployed to Netlify. MVP serves Lee's Summit at the apex domain; once a second
// city ships, add its subdomain in src/config/cities.ts and configure Netlify's
// wildcard domain alias for *.nearbygem.com (see README "Adding a city").
export default defineConfig({
  site: 'https://nearbygem.com',
  redirects: {
    '/directory': '/gems',
  },
});
