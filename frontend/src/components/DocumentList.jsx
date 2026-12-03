import React, { useEffect, useState, useCallback } from 'react';
import { FileText, RefreshCw, ExternalLink } from 'lucide-react';
import { fetchDocuments, API_BASE_URL } from '../services/api';

export default function DocumentList({ onStatusChange }) {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchDocuments();
      setDocuments(data);
      if (onStatusChange) onStatusChange('connected');
    } catch (err) {
      setError(err.message || 'Failed to load documents');
      if (onStatusChange) onStatusChange('error');
    } finally {
      setIsLoading(false);
    }
  }, [onStatusChange]);

  useEffect(() => {
    let ignore = false;

    fetchDocuments()
      .then((data) => {
        if (!ignore) {
          setDocuments(data);
          setError(null);
          if (onStatusChange) onStatusChange('connected');
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message || 'Failed to load documents');
          if (onStatusChange) onStatusChange('error');
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [onStatusChange]);

  const formatDate = (isoString) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return isoString;
    }
  };

  const renderStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'processed') {
      return (
        <span className="status-tag status-tag-processed">
          Indexed
        </span>
      );
    }
    if (s === 'failed') {
      return (
        <span className="status-tag status-tag-failed">
          Failed
        </span>
      );
    }
    return (
      <span className="status-tag status-tag-neutral">
        {status || 'Uploaded'}
      </span>
    );
  };

  const getFileUrl = (filePath) => {
    if (!filePath) return '#';
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }
    return `${API_BASE_URL}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
  };

  return (
    <aside className="library-card" aria-labelledby="library-heading">
      <header className="library-header">
        <div className="library-title-group">
          <h2 id="library-heading" className="library-title">
            Document Library
          </h2>
          <span className="library-count-badge">
            {documents.length}
          </span>
        </div>

        <button
          type="button"
          onClick={loadDocuments}
          className="btn-library-refresh"
          title="Refresh indexed documents"
          disabled={isLoading}
          aria-label="Refresh indexed documents"
        >
          <RefreshCw size={13} className={isLoading ? 'spin-icon' : ''} />
        </button>
      </header>

      <p className="library-caption">
        Source documents chunked and indexed in the college vector knowledge base.
      </p>

      <div className="library-content">
        {isLoading ? (
          <div className="library-state-wrap">
            <RefreshCw size={15} className="spin-icon text-muted" />
            <span className="state-label">Loading documents...</span>
          </div>
        ) : error ? (
          <div className="library-state-wrap">
            <span className="state-error-text">Failed to fetch documents</span>
            <button
              type="button"
              onClick={loadDocuments}
              className="btn-retry-inline"
            >
              Retry
            </button>
          </div>
        ) : documents.length === 0 ? (
          <div className="library-state-wrap">
            <span className="state-label">No documents uploaded yet.</span>
          </div>
        ) : (
          <ul className="library-list" role="list">
            {documents.map((doc) => (
              <li key={doc.id} className="library-item">
                <div className="library-item-top">
                  <div className="library-item-name">
                    <FileText size={14} className="doc-icon-svg" aria-hidden="true" />
                    <span className="doc-title-text" title={doc.title}>
                      {doc.title}
                    </span>
                  </div>
                  {renderStatusBadge(doc.status)}
                </div>

                <div className="library-item-meta">
                  <span className="doc-date-text">
                    {formatDate(doc.created_at)}
                  </span>

                  {doc.file && (
                    <a
                      href={getFileUrl(doc.file)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="doc-file-anchor"
                      title={`View ${doc.title} PDF`}
                    >
                      <span>PDF</span>
                      <ExternalLink size={11} strokeWidth={2} />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
