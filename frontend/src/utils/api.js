// Central API Helper
export const fetchApi = async (endpoint, token, method = 'GET', body = null) => {
  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  };
  if (body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const res  = await fetch(`${baseUrl}${endpoint}`, options);
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Server error' }));
    throw new Error(error.message || 'Fetch failed');
  }
  return await res.json();
};
