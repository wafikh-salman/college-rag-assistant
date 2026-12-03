import React from 'react';
import { BookOpen } from 'lucide-react';

export default function Header({ connectionStatus = 'checking' }) {
  const getStatusDetails = () => {
    switch (connectionStatus) {
      case 'connected':
        return {
          dotClass: 'status-dot-connected',
          label: 'API Connected',
        };
      case 'error':
      case 'disconnected':
        return {
          dotClass: 'status-dot-error',
          label: 'Backend Offline',
        };
      case 'checking':
      default:
        return {
          dotClass: 'status-dot-checking',
          label: 'Checking API',
        };
    }
  };

  const status = getStatusDetails();

  return (
    <header className="app-nav">
      <div className="nav-container">
        <div className="nav-brand">
          <div className="nav-mark" aria-hidden="true">
            <BookOpen size={17} strokeWidth={2} />
          </div>
          <span className="nav-title">College RAG Assistant</span>
        </div>

        <div className="nav-meta">
          <div
            className="nav-status-badge"
            role="status"
            aria-live="polite"
            title={`Backend status: ${status.label}`}
          >
            <span className={`status-indicator-dot ${status.dotClass}`} />
            <span className="status-indicator-label">{status.label}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
