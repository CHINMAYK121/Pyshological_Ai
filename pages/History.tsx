import React, { useState } from 'react';
import { Message } from '../types';
import { Calendar, Clock, MessageCircle, FileText, Brain } from 'lucide-react';
import { LIWCAnalysisResult } from '../services/liwc';
import ReactMarkdown from 'react-markdown';

interface HistoryProps {
  history: Message[];
  liwcHistory?: LIWCAnalysisResult[];
}

export const History: React.FC<HistoryProps> = ({ history, liwcHistory = [] }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'liwc'>('chat');
  // Group by generic session for demo (assuming all messages are current session)
  const sessionDate = new Date();

  return (
    <div className="p-6 bg-slate-50 min-h-[calc(100vh-4rem)]">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Session History</h1>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-100 p-3 rounded-lg">
                <Calendar className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Current Session</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3" />
                  Started {sessionDate.toLocaleTimeString()}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'chat' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                Chat History
              </button>
              <button
                onClick={() => setActiveTab('liwc')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'liwc' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                LIWC Analysis
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {activeTab === 'chat' ? (
              history.length === 0 ? (
                <div className="p-8 text-center text-slate-400">No messages recorded in this session.</div>
              ) : (
                history.slice().reverse().map((msg) => (
                  <div key={msg.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${msg.role === 'user' ? 'bg-indigo-500' : 'bg-emerald-500'}`} />
                      <div className="flex-1">
                        <div className="flex justify-between mb-1">
                          <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                            {msg.role === 'model' ? 'MindSight AI' : 'You'}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(msg.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-slate-700 text-sm line-clamp-2">{msg.text}</p>
                      </div>
                    </div>
                  </div>
                ))
              )
            ) : (
              liwcHistory.length === 0 ? (
                <div className="p-8 text-center text-slate-400">No LIWC analyses recorded in this session.</div>
              ) : (
                liwcHistory.map((analysis, index) => (
                  <div key={index} className="p-6 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="bg-purple-100 p-2 rounded-lg shrink-0">
                        <Brain className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-bold text-slate-800">Psychological Profile Analysis</h4>
                            <span className="text-xs text-slate-500">Analysis #{index + 1}</span>
                          </div>
                          {analysis.predictions?.clinical_referral?.is_recommended && (
                            <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full font-medium">
                              Referral Recommended
                            </span>
                          )}
                        </div>

                        <div className="bg-slate-50 rounded-lg p-4 mb-4 border border-slate-100">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-slate-500 block text-xs">Emotional Tone</span>
                              <span className="font-medium text-slate-700">
                                {(analysis.liwc_summary.linguistic_dimensions.emotional_tone_score * 100).toFixed(0)}%
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-xs">Authenticity</span>
                              <span className="font-medium text-slate-700">
                                {(analysis.liwc_summary.linguistic_dimensions.authenticity_score * 100).toFixed(0)}%
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-xs">Analytic Thinking</span>
                              <span className="font-medium text-slate-700">
                                {(analysis.liwc_summary.linguistic_dimensions.analytic_thinking_score * 100).toFixed(0)}%
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-xs">Clout</span>
                              <span className="font-medium text-slate-700">
                                {(analysis.liwc_summary.linguistic_dimensions.clout_score * 100).toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="prose prose-sm max-w-none text-slate-600 bg-white p-4 rounded-lg border border-slate-200">
                          <ReactMarkdown>
                            {analysis.final_profile.split('**Executive Summary**')[1]?.split('**Personality Architecture**')[0] || "Summary not available."}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};