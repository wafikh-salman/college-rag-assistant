/**
 * API service for communicating with the Django REST Framework backend.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

/**
 * Ask a question to the College RAG Assistant.
 * @param {string} question - Question to query against college policy documents.
 * @returns {Promise<{ question: string, answer: string, sources: Array<{ document_title: string, chunk_index: number, distance?: number }> }>}
 */
export async function askQuestion(question) {
  const trimmed = question?.trim();
  if (!trimmed) {
    throw new Error('A non-empty question is required.');
  }

  const response = await fetch(`${API_BASE_URL}/api/ask/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ question: trimmed }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg = data?.error || data?.detail || `Server error (${response.status})`;
    throw new Error(errorMsg);
  }

  return data;
}

/**
 * Fetch the list of indexed college policy documents.
 * @returns {Promise<Array<{ id: number, title: string, file: string, status: string, created_at: string }>>}
 */
export async function fetchDocuments() {
  const response = await fetch(`${API_BASE_URL}/api/documents/`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg = data?.error || data?.detail || `Failed to fetch documents (${response.status})`;
    throw new Error(errorMsg);
  }

  return Array.isArray(data) ? data : [];
}

export { API_BASE_URL };
