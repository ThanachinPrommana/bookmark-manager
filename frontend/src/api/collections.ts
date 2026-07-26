export interface Collection {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

const API_URL = import.meta.env.VITE_API_URL;

export const collectionsApi = {
  async getAll(token: string): Promise<Collection[]> {
    const res = await fetch(`${API_URL}/collections`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to fetch collections');
    return res.json();
  },

  async create(name: string, token: string): Promise<Collection> {
    const res = await fetch(`${API_URL}/collections`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw new Error('Failed to create collection');
    return res.json();
  },

  async update(id: string, name: string, token: string): Promise<Collection> {
    const res = await fetch(`${API_URL}/collections/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw new Error('Failed to update collection');
    return res.json();
  },

  async delete(id: string, token: string): Promise<void> {
    const res = await fetch(`${API_URL}/collections/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to delete collection');
  },
};
