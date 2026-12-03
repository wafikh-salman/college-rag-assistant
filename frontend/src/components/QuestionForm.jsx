import React, { useState } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';

const SUGGESTIONS = [
  'What is the minimum attendance required for exams?',
  'What are the library opening hours?',
  'How do I report an attendance record error?',
];

export default function QuestionForm({ onSubmit, isLoading }) {
  const [question, setQuestion] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = question.trim();

    if (!trimmed) {
      setValidationError('Please enter a question before submitting.');
      return;
    }

    setValidationError('');
    onSubmit(trimmed);
  };

  const handleSuggestionClick = (query) => {
    setQuestion(query);
    setValidationError('');
    if (!isLoading) {
      onSubmit(query);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <section className="composer-section" aria-label="Ask a question">
      <form onSubmit={handleSubmit} className="composer-form" noValidate>
        <div className={`composer-box ${validationError ? 'has-error' : ''} ${isLoading ? 'is-loading' : ''}`}>
          <label htmlFor="question-input" className="sr-only">
            Ask a question about your college documents
          </label>
          <textarea
            id="question-input"
            rows={3}
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (validationError) setValidationError('');
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your college documents..."
            className="composer-textarea"
            disabled={isLoading}
            aria-invalid={!!validationError}
            aria-describedby={validationError ? 'composer-error-text' : undefined}
          />

          <div className="composer-bottom-bar">
            <span className="composer-key-hint">
              <kbd>Enter</kbd> to submit, <kbd>Shift + Enter</kbd> for line break
            </span>

            <button
              type="submit"
              className="btn-ask"
              disabled={isLoading || !question.trim()}
              aria-busy={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={15} className="spin-icon" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <span>Ask question</span>
                  <ArrowUp size={15} strokeWidth={2.2} />
                </>
              )}
            </button>
          </div>
        </div>

        {validationError && (
          <p id="composer-error-text" className="composer-validation-error" role="alert">
            {validationError}
          </p>
        )}
      </form>

      <div className="suggested-queries-wrap">
        <span className="suggested-queries-label">Suggested questions</span>
        <div className="suggested-chips" role="list">
          {SUGGESTIONS.map((s, idx) => (
            <button
              key={idx}
              type="button"
              className="chip-button"
              onClick={() => handleSuggestionClick(s)}
              disabled={isLoading}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
