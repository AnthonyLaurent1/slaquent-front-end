import { fetchWithJson } from './config';

export const listRooms = (userId) => {
  return fetchWithJson(`/users/${userId}/rooms`);
};

export const createOrGetRoom = (currentUserId, targetUserId) => {
  return fetchWithJson('/rooms', {
    method: 'POST',
    body: JSON.stringify({ currentUserId, targetUserId }),
  });
};

export const listMessages = (roomId, userId, limit = 50) => {
  return fetchWithJson(`/rooms/${roomId}/messages?userId=${userId}&limit=${limit}`);
};
