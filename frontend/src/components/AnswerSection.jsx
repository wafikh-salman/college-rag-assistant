import React from 'react';
import { AlertCircle, FileText, CornerDownRight } from 'lucide-react';

export default function AnswerSection({ answerData, isLoading, error }) {
  if (isLoading) {
    return (
      <section className="answer-panel is-loading" aria-live="polite">
        <div className="skeleton-bar skeleton-title" />
        <div className="skeleton-lines-stack">
          <div className="skeleton-bar line-w-95" />
          <div className="skeleton-bar line-w-85" />
          <div className="skeleton-bar line-w-65" />
        </div>
        <p className="loading-status-text">
          Retrieving policy passages from vector index & synthesizing response...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="answer-panel error-panel" role="alert">
        <div className="error-header">
          <AlertCircle size={18} className="error-icon" />
          <h2 className="error-title">Unable to complete request</h2>
        </div>
        <p className="error-message-text">{error}</p>
        <p className="error-hint-text">
          Verify that the Django backend is running at <code>http://127.0.0.1:8000</code> and the vector index is initialized.
        </p>
      </section>
    );
  }

  if (!answerData) {
    return (
      <section className="answer-panel empty-panel">
        <div className="empty-panel-inner">
          <div className="empty-mark" aria-hidden="true">
            <CornerDownRight size={20} />
          </div>
          <h2 className="empty-title">Ready for your inquiry</h2>
          <p className="empty-description">
            Submit a query above to search through indexed college handbooks, exam policies, and academic regulations.
            Responses are cited directly from source documents.
          </p>
        </div>
      </section>
    );
  }

  const { question, answer, sources = [] } = answerData;

  return (
    <article className="answer-panel result-panel" aria-labelledby="answer-heading">
      <header className="answer-header">
        <span className="query-meta-tag">Query</span>
        <h2 className="submitted-query-text">
          {question}
        </h2>
      </header>

      <section className="answer-content-block">
        <h3 id="answer-heading" className="answer-section-label">
          Answer
        </h3>
        <div className="answer-prose">
          {answer}
        </div>
      </section>

      {sources && sources.length > 0 && (
        <section className="citations-block" aria-labelledby="citations-heading">
          <h3 id="citations-heading" className="citations-section-label">
            Sources cited ({sources.length})
          </h3>

          <div className="citations-list">
            {sources.map((src, index) => {
              const docTitle = src.document_title || 'Document';
              const chunkIdx = src.chunk_index ?? index;
              const hasDistance = typeof src.distance === 'number';

              return (
                <div key={index} className="citation-row">
                  <div className="citation-main">
                    <FileText size={14} className="citation-doc-icon" aria-hidden="true" />
                    <span className="citation-title" title={docTitle}>
                      {docTitle}
                    </span>
                  </div>

                  <div className="citation-metadata">
                    <span className="citation-chunk-tag">
                      Chunk {chunkIdx}
                    </span>
                    {hasDistance && (
                      <span className="citation-distance" title="Cosine distance metric">
                        dist {src.distance.toFixed(4)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
