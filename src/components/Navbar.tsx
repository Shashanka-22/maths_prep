import React from 'react';
import { Volume2, VolumeX, Home, BookOpen, Sparkles, RotateCcw, BarChart3 } from 'lucide-react';
import { AppView } from '../types/quiz';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  wrongCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  soundEnabled,
  onToggleSound,
  wrongCount,
}) => {
  const navItems: { view: AppView; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { view: 'home', label: 'Home', shortLabel: 'Home', icon: <Home className="w-4 h-4" /> },
    { view: 'paper-map', label: 'Paper Levels', shortLabel: 'Levels', icon: <BookOpen className="w-4 h-4" /> },
    { view: 'practice-setup', label: 'Practice More', shortLabel: 'Practice', icon: <Sparkles className="w-4 h-4" /> },
    {
      view: 'retry',
      label: wrongCount > 0 ? `Try Again (${wrongCount})` : 'Try Again',
      shortLabel: 'Retry',
      icon: <RotateCcw className="w-4 h-4" />,
    },
    { view: 'progress', label: 'My Journey', shortLabel: 'Journey', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-blue-700 hover:text-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            MathQuest Class 3
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const active = currentView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  className={`text-sm font-bold whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-blue-700 border-b-2 border-blue-600'
                      : 'text-slate-600 hover:text-blue-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action (Sound Toggle) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                soundEnabled
                  ? 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-600" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Thumb Bottom Navigation Bar (compact <= 64px) */}
      {currentView !== 'quiz' && (
        <nav
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-blue-100 px-2 py-1.5 flex items-center justify-around"
          aria-label="Mobile Navigation"
        >
          {navItems.map((item) => {
            const active = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] px-2 py-1 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                  active ? 'text-blue-700 bg-blue-50' : 'text-slate-500 hover:text-blue-700'
                }`}
              >
                {item.icon}
                <span className="mt-0.5 whitespace-nowrap">{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
};
