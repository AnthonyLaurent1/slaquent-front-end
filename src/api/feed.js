import { fetchWithJson } from './config';

export const listFeed = (params = '') => {
  const query = typeof params === 'string' && params ? `?${params}` : '';
  return fetchWithJson(`/feed${query}`);
};

export default { listFeed };
