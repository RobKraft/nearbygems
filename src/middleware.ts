import { defineMiddleware } from 'astro:middleware';
import { resolveCityFromHost } from './lib/city';

export const onRequest = defineMiddleware((context, next) => {
  const host = context.request.headers.get('host');
  context.locals.city = resolveCityFromHost(host);
  return next();
});
