export const environment = {
  production: false,
  // Requests go to '/api'; the dev server proxies it to the backend (proxy.conf.json)
  // and in production nginx proxies it to the backend container.
  apiUrl: '/api',
};
