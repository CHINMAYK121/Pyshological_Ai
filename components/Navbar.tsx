import React from 'react';
import { MessageSquare, LayoutDashboard, History, LogOut, BrainCircuit } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setView: (view: 'chat' | 'dashboard' | 'history') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView, onLogout }) => {
  const navItemClass = (viewName: string) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
      currentView === viewName
        ? 'bg-indigo-100 text-indigo-700 font-medium'
        : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center sticky top-0 z-50 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <BrainCircuit className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold text-slate-800 tracking-tight">MindSight</span>
      </div>

      <div className="flex items-center gap-4">
        <button onClick={() => setView('chat')} className={navItemClass('chat')}>
          <MessageSquare className="w-4 h-4" />
          Chat
        </button>
        <button onClick={() => setView('dashboard')} className={navItemClass('dashboard')}>
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </button>
        <button onClick={() => setView('history')} className={navItemClass('history')}>
          <History className="w-4 h-4" />
          History
        </button>
      </div>

      <button
        onClick={onLogout}
        className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    </nav>
  );
};