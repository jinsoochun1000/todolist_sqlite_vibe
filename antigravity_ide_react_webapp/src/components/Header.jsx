import React from 'react';
import { Sparkles, Sun, Moon, Database } from 'lucide-react';

export default function Header({ isDark, onToggleTheme, totalCount, isDbConnected }) {
  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo-badge">
          <Sparkles className="logo-icon" size={22} />
        </div>
        <div>
          <div className="logo-title-row">
            <h1 className="logo-title">심플메모</h1>
            <span className="logo-subtitle">simplememo</span>
          </div>
          <p className="app-desc">React & SQLite 기반 가볍고 빠른 한줄 메모장</p>
        </div>
      </div>

      <div className="header-right">
        <div className={`db-status-badge ${isDbConnected ? 'connected' : 'disconnected'}`}>
          <Database size={14} />
          <span className="db-status-dot"></span>
          <span>{isDbConnected ? 'SQLite 연동됨' : '연결 확인중'}</span>
        </div>

        <div className="count-pill">
          <span className="count-label">전체 메모</span>
          <span className="count-number" id="memo-total-count">{totalCount}</span>
        </div>

        <button 
          className="theme-toggle-btn" 
          onClick={onToggleTheme} 
          title={isDark ? '라이트 모드로 변경' : '다크 모드로 변경'}
          aria-label="테마 전환"
          id="btn-theme-toggle"
        >
          {isDark ? <Sun size={18} className="theme-icon sun" /> : <Moon size={18} className="theme-icon moon" />}
        </button>
      </div>
    </header>
  );
}
