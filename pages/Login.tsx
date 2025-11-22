import React, { useState } from 'react';
import { BrainCircuit, ArrowRight, User, Mail, Sparkles } from 'lucide-react';

interface LoginProps {
  onLogin: (name: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email) onLogin(name);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/50 to-slate-100 p-6 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-indigo-200/20 rounded-full blur-3xl" />
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-purple-200/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-[10%] left-[20%] w-[30%] h-[30%] bg-blue-200/20 rounded-full blur-3xl" />
      </div>

      <div className="max-w-[440px] w-full bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 relative z-10 overflow-hidden transition-all duration-500 hover:shadow-[0_8px_40px_rgb(0,0,0,0.08)]">
        
        {/* Header Section */}
        <div className="relative pt-12 pb-8 px-8 text-center">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-50/50 to-transparent" />
            
            <div className="relative mx-auto w-20 h-20 mb-6">
                <div className="absolute inset-0 bg-indigo-600 rounded-2xl rotate-3 opacity-20 animate-pulse"></div>
                <div className="absolute inset-0 bg-indigo-600 rounded-2xl -rotate-3 opacity-20 animate-pulse delay-75"></div>
                <div className="relative w-full h-full bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                    <BrainCircuit className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -right-2 -top-2 bg-white rounded-full p-1.5 shadow-sm border border-indigo-50">
                    <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400" />
                </div>
            </div>

            <h1 className="text-3xl font-bold text-slate-800 tracking-tight mb-2">Welcome Back</h1>
            <p className="text-slate-500 text-sm">Sign in to continue your mental wellness journey with MindSight AI.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="px-8 pb-10 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 ml-1 uppercase tracking-wider">Full Name</label>
            <div className={`relative group transition-all duration-300 ${focusedField === 'name' ? 'scale-[1.02]' : ''}`}>
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className={`w-5 h-5 transition-colors ${focusedField === 'name' ? 'text-indigo-600' : 'text-slate-400'}`} />
                </div>
                <input
                  type="text"
                  required
                  className={`w-full pl-11 pr-4 py-3.5 bg-slate-50 border-2 rounded-xl outline-none transition-all duration-300 font-medium text-slate-700 placeholder-slate-400 ${
                    focusedField === 'name' 
                        ? 'border-indigo-600 bg-white shadow-lg shadow-indigo-100/50' 
                        : 'border-slate-100 hover:border-slate-200'
                  }`}
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 ml-1 uppercase tracking-wider">Email Address</label>
            <div className={`relative group transition-all duration-300 ${focusedField === 'email' ? 'scale-[1.02]' : ''}`}>
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className={`w-5 h-5 transition-colors ${focusedField === 'email' ? 'text-indigo-600' : 'text-slate-400'}`} />
                </div>
                <input
                  type="email"
                  required
                  className={`w-full pl-11 pr-4 py-3.5 bg-slate-50 border-2 rounded-xl outline-none transition-all duration-300 font-medium text-slate-700 placeholder-slate-400 ${
                    focusedField === 'email' 
                        ? 'border-indigo-600 bg-white shadow-lg shadow-indigo-100/50' 
                        : 'border-slate-100 hover:border-slate-200'
                  }`}
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                />
            </div>
          </div>
          
          <button
            type="submit"
            className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 hover:-translate-y-0.5"
          >
            <span>Start Assessment</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="bg-slate-50/80 p-4 text-center border-t border-slate-100">
          <p className="text-xs text-slate-400 font-medium">
            Secure • Private • AI-Powered
          </p>
        </div>
      </div>
    </div>
  );
};