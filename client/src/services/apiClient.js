const API_BASE = '/api';

// API client wrapper for fetch requests
export async function apiClient(endpoint, config = {}) {
  const storedSession = localStorage.getItem('storehub_session');
  let authToken = null;

  if (storedSession) {
    try {
      const parsed = JSON.parse(storedSession);
      authToken = parsed.token;
    } catch (e) {
      // Ignore parse errors
    }
  }

  const headers = {
    'Content-Type': 'application/json',
    ...config.headers,
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const fetchOptions = {
    method: config.method || 'GET',
    headers,
  };

  if (config.body) {
    fetchOptions.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, fetchOptions);

  const responseData = await response.json();

  if (!response.ok) {
    const errorMessage = responseData.message || responseData.issues?.join(', ') || 'Request failed.';
    throw new Error(errorMessage);
  }

  return responseData;
}
