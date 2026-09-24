import React, { useState } from 'react';
import { PlusCircle, Search, Clock, ChevronRight, FileText, AlertCircle } from 'lucide-react';

export default function MemoList({ memos, onSelectMemo, onCreateMemo, isLoading }) {
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const MAX_LENGTH = 150;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) {
      setErrorMsg('메모 내용을 입력해주세요.');
      return;
    }
    setErrorMsg('');
    const success = await onCreateMemo(trimmed);
    if (success) {
      setInputText('');
    }
  };

  const filteredMemos = memos.filter((memo) =>
    memo.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr.replace(' ', 'T'));
      if (isNaN(d.getTime())) return dateStr;
      
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      return `${year}.${month}.${day} ${hours}:${minutes}`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="memo-list-page fade-in">
      {/* 1. 한줄 메모 등록 영역 */}
      <section className="memo-create-card">
        <div className="card-header-badge">
          <PlusCircle size={16} />
          <span>한줄메모 등록</span>
        </div>
        
        <form onSubmit={handleSubmit} className="memo-create-form" id="memo-create-form">
          <div className="input-wrapper">
            <input
              id="memo-input"
              type="text"
              className="memo-input"
              placeholder="기억하고 싶은 한 줄 메모를 작성하세요..."
              value={inputText}
              onChange={(e) => {
                if (e.target.value.length <= MAX_LENGTH) {
                  setInputText(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }
              }}
              maxLength={MAX_LENGTH}
              disabled={isLoading}
              autoComplete="off"
            />
            <span className={`char-counter ${inputText.length >= MAX_LENGTH ? 'max' : ''}`}>
              {inputText.length} / {MAX_LENGTH}
            </span>
          </div>

          <button
            type="submit"
            id="btn-memo-submit"
            className="btn btn-primary btn-submit"
            disabled={isLoading || !inputText.trim()}
          >
            <PlusCircle size={18} />
            <span>등록</span>
          </button>
        </form>

        {errorMsg && (
          <div className="form-error">
            <AlertCircle size={14} />
            <span>{errorMsg}</span>
          </div>
        )}
      </section>

      {/* 2. 검색 및 필터 바 */}
      <div className="list-toolbar">
        <div className="search-bar">
          <Search size={16} className="search-icon" />
          <input
            id="search-memo-input"
            type="text"
            placeholder="메모 내용 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              title="검색어 지우기"
            >
              ✕
            </button>
          )}
        </div>
        <div className="toolbar-info">
          {searchQuery ? (
            <span>검색결과: <strong>{filteredMemos.length}</strong>건</span>
          ) : (
            <span>전체 <strong>{memos.length}</strong>건의 한줄메모</span>
          )}
        </div>
      </div>

      {/* 3. 메모 목록 영역 */}
      <div className="memo-items-container">
        {filteredMemos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrap">
              <FileText size={40} />
            </div>
            <h3>
              {searchQuery ? '일치하는 메모가 없습니다' : '등록된 한줄메모가 없습니다'}
            </h3>
            <p>
              {searchQuery
                ? '다른 키워드로 검색해보시거나 새로운 메모를 등록해보세요.'
                : '상단의 입력창에 오늘 기억할 한 줄 메모를 등록해보세요!'}
            </p>
          </div>
        ) : (
          <ul className="memo-list" id="memo-list">
            {filteredMemos.map((memo, index) => (
              <li
                key={memo.id}
                id={`memo-item-${memo.id}`}
                className="memo-card-item"
                onClick={() => onSelectMemo(memo)}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectMemo(memo);
                  }
                }}
              >
                <div className="memo-item-left">
                  <span className="memo-index-badge">#{memos.length - index}</span>
                  <div className="memo-content-box">
                    <p className="memo-text">{memo.content}</p>
                    <div className="memo-meta">
                      <Clock size={12} />
                      <span>{formatDate(memo.created_at)}</span>
                      {memo.updated_at && memo.updated_at !== memo.created_at && (
                        <span className="updated-tag">(수정됨)</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="memo-item-right">
                  <span className="action-hint">상세보기</span>
                  <ChevronRight size={18} className="chevron-icon" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
