import React from 'react';
import { BookOpen, ChevronRight, BarChart2, Heart, Activity } from 'lucide-react';

interface LiwcIntroProps {
  onNext: () => void;
}

export const LiwcIntro: React.FC<LiwcIntroProps> = ({ onNext }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="grid md:grid-cols-2">
          <div className="p-8 md:p-12 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium w-fit mb-6">
              <BookOpen className="w-4 h-4" />
              Methodology
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-4">Understanding LIWC Analysis</h1>
            <p className="text-slate-600 mb-6 leading-relaxed">
              Before we begin, it's helpful to understand how MindSight AI works. We use 
              <strong className="text-slate-900"> Linguistic Inquiry and Word Count (LIWC)</strong>, 
              a transparent text analysis method that connects word choices to psychological states.
            </p>
            
            <div className="space-y-4 mb-8">
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                  <BarChart2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Analytical Thinking</h3>
                  <p className="text-sm text-slate-500">Measures logical and formal thinking patterns.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center shrink-0">
                  <Heart className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Emotional Tone</h3>
                  <p className="text-sm text-slate-500">Tracks the positivity or negativity of your expression.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
                  <Activity className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Authenticity</h3>
                  <p className="text-sm text-slate-500">Detects honesty, vulnerability, and personal connection.</p>
                </div>
              </div>
            </div>

            <button
              onClick={onNext}
              className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
            >
              Take the Baseline Test
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="bg-indigo-600 p-8 md:p-12 text-white flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500 rounded-full -ml-16 -mb-16 blur-3xl"></div>
            
            <h2 className="text-2xl font-bold mb-6 relative z-10">Why this matters?</h2>
            <p className="text-indigo-100 mb-8 relative z-10">
              "The words we use in daily life reflect who we are and the social relationships we are in."
            </p>
            <div className="bg-white/10 p-6 rounded-xl backdrop-blur-sm border border-white/20 relative z-10">
              <div className="text-sm text-indigo-200 uppercase tracking-wider font-semibold mb-2">Sample Analysis</div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Clout</span>
                  <span className="font-mono">High (85/100)</span>
                </div>
                <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                  <div className="bg-white h-full w-[85%]"></div>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Anxiety</span>
                  <span className="font-mono">Low (12/100)</span>
                </div>
                <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                  <div className="bg-white h-full w-[12%]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};