import React from 'react';
import { ShieldCheck, CheckCircle } from 'lucide-react';
import { TERMS_CONTENT } from '../constants';
import ReactMarkdown from 'react-markdown'; // Assume standard markdown rendering or just render text

interface TermsProps {
  onAccept: () => void;
}

export const Terms: React.FC<TermsProps> = ({ onAccept }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-800">Terms of Service & Privacy</h2>
        </div>
        
        <div className="p-6 overflow-y-auto text-slate-600 leading-relaxed space-y-4 flex-1">
            {/* Simple markdown-like rendering */}
            {TERMS_CONTENT.split('\n').map((line, i) => (
                <p key={i} className={line.startsWith('**') || line.startsWith('#') ? 'font-semibold text-slate-800 mt-4' : ''}>
                    {line.replace(/\*\*/g, '')}
                </p>
            ))}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onAccept}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
          >
            <CheckCircle className="w-5 h-5" />
            I Accept & Continue
          </button>
        </div>
      </div>
    </div>
  );
};