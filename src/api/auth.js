import { fetchWithJson } from './config';

export const listUsers = () => {
  return fetchWithJson('/users');
};

export const registerUser = (username) => {
  return fetchWithJson('/users/register', {
    method: 'POST',
    body: JSON.stringify({ username }),
  });
};
