// Use Vite environment variable when available. Defaults to '/api'
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

const normalizeBase = (base) => {
  if (!base) return '';
  return base.endsWith('/') ? base.slice(0, -1) : base;
};

const buildUrl = (endpoint) => {
  if (!endpoint) return normalizeBase(API_BASE_URL) || '/';
  // If endpoint is already an absolute URL or protocol-relative, return as-is
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(endpoint) || endpoint.startsWith('//')) {
    return endpoint;
  }

  const base = normalizeBase(API_BASE_URL) || '';
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${base}${path}`;
};

export const fetchWithJson = async (url, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers),
  };

  let body = options.body;
  if (body !== undefined && typeof body !== 'string' && headers['Content-Type']?.includes('application/json')) {
    body = JSON.stringify(body);
  }

  const finalUrl = buildUrl(url);

  const response = await fetch(finalUrl, {
    ...options,
    headers,
    body,
  });

  if (!response.ok) {
    let errorBody;
    try {
      errorBody = await response.json();
    } catch (e) {
      console.error('Failed to parse error response as JSON:', e);
      errorBody = { error: response.statusText || 'UNKNOWN_ERROR' };
    }
    const message = errorBody?.error || errorBody?.message || response.statusText;
    const err = new Error(message);
    err.status = response.status;
    err.body = errorBody;
    throw err;
  }

  if (response.status === 204) return null;

  const text = await response.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch (e) {
    console.error('Failed to parse JSON response:', e);
    return text;
  }
};
