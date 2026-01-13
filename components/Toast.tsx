'use client';

import { useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'error' | 'warning' | 'success' | 'info';
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type = 'info', onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const getIcon = () => {
    switch (type) {
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'success':
        return '✓';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  const getColors = () => {
    switch (type) {
      case 'error':
        return 'bg-red-500/90 border-red-400 text-white';
      case 'warning':
        return 'bg-amber-500/90 border-amber-400 text-white';
      case 'success':
        return 'bg-green-500/90 border-green-400 text-white';
      case 'info':
      default:
        return 'bg-cyan-500/90 border-cyan-400 text-white';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-[100] animate-in slide-in-from-top-2 fade-in duration-300">
      <div
        className={`flex items-center gap-3 px-5 py-3 rounded-xl border-2 shadow-2xl backdrop-blur-sm ${getColors()}`}
      >
        <span className="text-2xl">{getIcon()}</span>
        <p className="font-semibold text-sm">{message}</p>
        <button
          onClick={onClose}
          className="ml-2 hover:opacity-70 transition-opacity"
          aria-label="Close notification"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
