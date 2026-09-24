// API client for 심플메모 SQLite backend

const API_BASE_URL = '/api/memos';

export const memoApi = {
  // 1. 목록 조회
  async getAll() {
    const res = await fetch(API_BASE_URL);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '메모 목록을 불러오는데 실패했습니다.');
    }
    const json = await res.json();
    return json.data;
  },

  // 2. 단일 메모 상세 조회
  async getById(id) {
    const res = await fetch(`${API_BASE_URL}/${id}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '메모를 불러올 수 없습니다.');
    }
    const json = await res.json();
    return json.data;
  },

  // 3. 한줄 메모 등록
  async create(content) {
    const res = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '메모 등록에 실패했습니다.');
    }
    const json = await res.json();
    return json.data;
  },

  // 4. 메모 수정
  async update(id, content) {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '메모 수정에 실패했습니다.');
    }
    const json = await res.json();
    return json.data;
  },

  // 5. 메모 삭제
  async delete(id) {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '메모 삭제에 실패했습니다.');
    }
    const json = await res.json();
    return json;
  },
};
