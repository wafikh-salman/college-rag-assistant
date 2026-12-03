import React, { useState } from 'react';
import Header from '../components/Header';
import QuestionForm from '../components/QuestionForm';
import AnswerSection from '../components/AnswerSection';
import DocumentList from '../components/DocumentList';
import { askQuestion } from '../services/api';

export default function Dashboard() {
  const [answerData, setAnswerData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('checking');

  const handleAskQuestion = async (question) => {
    if (isLoading) return; // Prevent duplicate concurrent submissions

    setIsLoading(true);
    setError(null);

    try {
      const data = await askQuestion(question);
      setAnswerData(data);
      setConnectionStatus('connected');
    } catch (err) {
      setError(err.message || 'An error occurred while answering your question.');
      setAnswerData(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <Header connectionStatus={connectionStatus} />

      <main className="workspace-main">
        <div className="workspace-container">
          <header className="hero-header">
            <h1 className="hero-headline">
              Your college knowledge, one question away.
            </h1>
            <p className="hero-subhead">
              Ask questions about your college documents and get answers grounded in the information available to the assistant.
            </p>
          </header>

          <div className="workspace-layout-grid">
            {/* Primary Interaction Area */}
            <div className="primary-column">
              <QuestionForm
                onSubmit={handleAskQuestion}
                isLoading={isLoading}
              />

              <AnswerSection
                answerData={answerData}
                isLoading={isLoading}
                error={error}
              />
            </div>

            {/* Document Library Sidebar */}
            <div className="secondary-column">
              <DocumentList onStatusChange={setConnectionStatus} />
            </div>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="footer-container">
          <p className="footer-text">
            College RAG Assistant &middot; Grounded question answering for institutional handbooks &amp; policies
          </p>
        </div>
      </footer>
    </div>
  );
}
