const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const getBookmarks = async (token: string, collectionId?: string | null) => {
  let url = `${API_URL}/bookmarks`;
  if (collectionId) {
    url += `?collectionId=${collectionId}`;
  }
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch bookmarks');
  }

  return response.json();
};

export const createBookmark = async (
  token: string,
  data: { title: string; url: string; collectionId?: string; notes?: string }
) => {
  const response = await fetch(`${API_URL}/bookmarks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create bookmark');
  }

  return response.json();
};

export const updateBookmark = async (
  token: string,
  id: string,
  data: { title?: string; url?: string; collectionId?: string | null; notes?: string }
) => {
  const response = await fetch(`${API_URL}/bookmarks/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update bookmark');
  }

  return response.json();
};

export const deleteBookmark = async (token: string, id: string) => {
  const response = await fetch(`${API_URL}/bookmarks/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to delete bookmark');
  }

  return response.json();
};
