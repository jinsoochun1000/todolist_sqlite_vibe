import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const { type = 'success', message } = toast;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={18} className="toast-icon success" />;
      case 'error':
        return <AlertCircle size={18} className="toast-icon error" />;
      default:
        return <Info size={18} className="toast-icon info" />;
    }
  };

  return (
    <div className={`toast-container ${type} fade-in`} id="app-toast">
      <div className="toast-content">
        {getIcon()}
        <span className="toast-msg">{message}</span>
      </div>
      <button className="toast-close" onClick={onClose} aria-label="알림 닫기">
        <X size={15} />
      </button>
    </div>
  );
}
