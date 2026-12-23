// The only file that talks to the backend.
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch(`${API_URL}/api/tasks${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check your internet connection and try again.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}

// Loading the list is safe to repeat, so it is tried once more if the connection drops
export const getTasks = () => request('').catch(() => request(''));
export const createTask = (task) => request('', 'POST', task);
export const updateTask = (id, task) => request(`/${id}`, 'PUT', task);
export const setTaskStatus = (id, status) => request(`/${id}`, 'PATCH', { status });
export const deleteTask = (id) => request(`/${id}`, 'DELETE');
