import React, { useState, useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import { AppState, UserProfile, Message, AnalysisResult, AssessmentAnswer } from './types';
import { MOCK_INITIAL_HISTORY } from './constants';
import { Login } from './pages/Login';
import { Terms } from './pages/Terms';
import { LiwcIntro } from './pages/LiwcIntro';
import { LiwcTest } from './pages/LiwcTest';
import { Chatbot } from './pages/Chatbot';
import { Dashboard } from './pages/Dashboard';
import { Navbar } from './components/Navbar';
import { History } from './pages/History';
import { geminiService } from './services/geminiService';

import { LIWCAnalysisResult } from './services/liwc';

function App() {
  // State for App Flow
  const [appState, setAppState] = useState<AppState>(AppState.LOGIN);
  const [user, setUser] = useState<UserProfile | null>(null);

  // State for Main App
  const [currentView, setCurrentView] = useState<'chat' | 'dashboard' | 'history'>('chat');
  const [chatHistory, setChatHistory] = useState<Message[]>(MOCK_INITIAL_HISTORY);
  const [latestAnalysis, setLatestAnalysis] = useState<AnalysisResult | null>(null);
  const [liwcHistory, setLiwcHistory] = useState<LIWCAnalysisResult[]>([]);

  // Trigger periodic analysis based on chat history
  useEffect(() => {
    if (appState === AppState.MAIN_APP && chatHistory.length > 2) {
      // Run analysis periodically (e.g., every 3rd message)
      if (chatHistory.length % 3 === 0) {
        const runAnalysis = async () => {
          const recentText = chatHistory
            .filter(m => m.role === 'user')
            .map(m => m.text)
            .join('\n');

          if (recentText.length > 10) {
            const result = await geminiService.analyzeText(recentText);
            setLatestAnalysis(result);
          }
        };
        runAnalysis();
      }
    }
  }, [chatHistory, appState]);


  // Handlers
  const handleLogin = (name: string) => {
    setUser({ name, email: '' });
    setAppState(AppState.TERMS);
  };

  const handleAcceptTerms = () => {
    setAppState(AppState.LIWC_INTRO);
  };

  const handleIntroNext = () => {
    setAppState(AppState.LIWC_TEST);
  };

  const handleTestComplete = (result: AnalysisResult, answers: AssessmentAnswer[]) => {
    if (user) {
      setUser({
        ...user,
        baselineAnalysis: result,
        assessmentAnswers: answers
      });
      setLatestAnalysis(result);
    }
    setAppState(AppState.MAIN_APP);
  };

  const handleLogout = () => {
    setUser(null);
    setAppState(AppState.LOGIN);
    setChatHistory(MOCK_INITIAL_HISTORY);
    setLatestAnalysis(null);
  };


  // Routing/View Logic
  const renderContent = () => {
    switch (appState) {
      case AppState.LOGIN:
        return <Login onLogin={handleLogin} />;
      case AppState.TERMS:
        return <Terms onAccept={handleAcceptTerms} />;
      case AppState.LIWC_INTRO:
        return <LiwcIntro onNext={handleIntroNext} />;
      case AppState.LIWC_TEST:
        return <LiwcTest onComplete={handleTestComplete} />;
      case AppState.MAIN_APP:
        return (
          <div className="flex flex-col min-h-screen bg-slate-50">
            <Navbar currentView={currentView} setView={setCurrentView} onLogout={handleLogout} />
            <main className="flex-1">
              {currentView === 'chat' && (
                <Chatbot
                  history={chatHistory}
                  setHistory={setChatHistory}
                  analysis={latestAnalysis}
                  assessmentAnswers={user?.assessmentAnswers}
                />
              )}
              {currentView === 'dashboard' && (
                <Dashboard
                  analysis={latestAnalysis}
                  history={chatHistory}
                  onLiwcAnalysisComplete={(result) => {
                    setLiwcHistory(prev => [...prev, result]);
                  }}
                />
              )}
              {currentView === 'history' && (
                <History history={chatHistory} liwcHistory={liwcHistory} />
              )}
            </main>
          </div>
        );
      default:
        return <div>Error: Unknown State</div>;
    }
  };

  return (
    <HashRouter>
      {renderContent()}
    </HashRouter>
  );
}

export default App;