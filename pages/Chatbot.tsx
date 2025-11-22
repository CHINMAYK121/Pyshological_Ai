
import React, { useState, useEffect, useRef } from 'react';
import { Message, AnalysisResult, AssessmentAnswer } from '../types';
import { Send, Loader2, Sparkles, User, ShieldCheck } from 'lucide-react';
import { geminiService } from '../services/geminiService';

interface ChatbotProps {
  history: Message[];
  setHistory: React.Dispatch<React.SetStateAction<Message[]>>;
  analysis: AnalysisResult | null;
  assessmentAnswers?: AssessmentAnswer[];
}

export const Chatbot: React.FC<ChatbotProps> = ({ history, setHistory, analysis, assessmentAnswers }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsgId = Date.now().toString();
    const userMsg: Message = {
      id: userMsgId,
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setHistory(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const assessmentContext = assessmentAnswers 
        ? JSON.stringify(assessmentAnswers.map(a => ({q: a.question, a: a.answer})))
        : undefined;

      // Gemini returns { text, userEmoji } now
      const response = await geminiService.sendMessage(history, input, assessmentContext);
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        timestamp: Date.now()
      };
      
      setHistory(prev => {
        // Update the specific user message with the detected emoji
        const updatedHistory = prev.map(msg => 
            msg.id === userMsgId ? { ...msg, emotionEmoji: response.userEmoji } : msg
        );
        return [...updatedHistory, aiMsg];
      });

    } catch (error) {
      console.error("Chat error", error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-50 relative">
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-32 scroll-smooth">
        <div className="max-w-3xl mx-auto space-y-8 py-4">
          
          {/* Intro Message / Empty State Decoration */}
          {history.length <= 1 && (
             <div className="text-center space-y-3 py-10 opacity-60">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-indigo-500" />
                </div>
                <p className="text-sm text-slate-500">MindSight AI is ready to listen.</p>
             </div>
          )}

          {history.map((msg) => {
             if (msg.role === 'system') return null;
             const isUser = msg.role === 'user';
             
             return (
              <div 
                key={msg.id}
                className={`flex gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'} animate-in fade-in slide-in-from-bottom-4 duration-500`}
              >
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-white ${isUser ? 'bg-indigo-600 text-white' : 'bg-white text-indigo-600'}`}>
                    {isUser ? <User className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                </div>

                {/* Message Bubble */}
                <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
                  <div 
                    className={`relative px-6 py-4 rounded-2xl shadow-sm text-[15px] leading-relaxed group transition-all duration-200 hover:shadow-md
                      ${isUser 
                        ? 'bg-indigo-600 text-white rounded-tr-sm' 
                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm'
                      }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    
                    {/* Detected Emotion Emoji Badge for User */}
                    {isUser && msg.emotionEmoji && (
                        <div className="absolute -top-2 -left-2 bg-white text-lg rounded-full w-6 h-6 flex items-center justify-center shadow-sm border border-slate-100 transform -rotate-12" title="Detected Emotion">
                            {msg.emotionEmoji}
                        </div>
                    )}
                  </div>
                  <span className={`text-[10px] text-slate-400 mt-2 px-1 font-medium select-none ${isUser ? 'text-right' : 'text-left'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Loading Indicator */}
          {loading && (
            <div className="flex gap-4 animate-in fade-in duration-300">
               <div className="w-10 h-10 rounded-full bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                  <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
               </div>
               <div className="bg-white px-6 py-4 rounded-2xl rounded-tl-sm border border-slate-100 shadow-sm flex items-center">
                  <div className="flex space-x-1.5">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                  </div>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white/95 to-transparent pt-10 pb-6 px-4 z-10">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] border border-slate-100 p-2 flex items-center gap-2 focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-200 transition-all duration-300">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message here..."
              className="flex-1 pl-4 py-3 bg-transparent outline-none text-slate-700 placeholder:text-slate-400 font-medium"
              disabled={loading}
              autoFocus
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 flex items-center justify-center"
            >
              <Send className="w-5 h-5 ml-0.5" />
            </button>
          </div>
          
          <div className="text-center mt-3 flex items-center justify-center gap-4 text-[11px] text-slate-400 font-medium">
             <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Private & Secure
             </span>
             <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                AI Enhanced
             </span>
          </div>
        </div>
      </div>
    </div>
  );
};
