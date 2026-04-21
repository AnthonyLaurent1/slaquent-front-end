export const API_BASE_URL = '/api';

export const fetchWithJson = async (url, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });
  
  if (!response.ok) {
    let errorBody;
    try {
      errorBody = await response.json();
    } catch (e) {
      errorBody = { error: 'UNKNOWN_ERROR' };
    }
    throw new Error(errorBody.error || response.statusText);
  }
  
  // Handle 204 No Content which might throw JSON parsing error
  if (response.status === 204) {
    return null;
  }
  
  return response.json();
};
