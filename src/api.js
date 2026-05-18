const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

function getJsonHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
}

export async function apiPost(path, body, token) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: getJsonHeaders(token),
    body: JSON.stringify(body),
  });
  return response.json();
}

export async function apiGet(path, token) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: getJsonHeaders(token),
  });
  return response.json();
}

export async function uploadNote(file, title, token) {
  const formData = new FormData();
  formData.append('note', file);
  formData.append('title', title);
  const response = await fetch(`${API_BASE}/notes/upload`, {
    method: 'POST',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
    body: formData,
  });
  return response.json();
}
