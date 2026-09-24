import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Check, X, Edit3, AlertCircle, Hash } from 'lucide-react';

export default function MemoEdit({ memo, onUpdateMemo, onCancel, isLoading }) {
  const [content, setContent] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef(null);

  const MAX_LENGTH = 150;

  useEffect(() => {
    if (memo) {
      setContent(memo.content || '');
    }
    // Auto focus the input on mount
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
      }
    }, 100);
  }, [memo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setErrorMsg('수정할 메모 내용을 입력해주세요.');
      return;
    }
    setErrorMsg('');
    await onUpdateMemo(memo.id, trimmed);
  };

  if (!memo) {
    return null;
  }

  return (
    <div className="memo-edit-page fade-in">
      {/* 상단 네비게이션 헤더 */}
      <div className="detail-top-nav">
        <button
          className="back-link-btn"
          onClick={onCancel}
          title="취소하고 상세페이지로 돌아가기"
          id="btn-edit-back"
        >
          <ArrowLeft size={18} />
          <span>취소하고 돌아가기</span>
        </button>
        <span className="page-indicator-badge edit-badge">메모 수정 페이지</span>
      </div>

      <article className="detail-card edit-card" id="memo-edit-card">
        <div className="detail-card-header">
          <div className="detail-badge-group">
            <span className="memo-id-tag">
              <Hash size={13} />
              메모 #{memo.id} 수정
            </span>
          </div>
          <span className="edit-tip-text">한 줄 단위로 명확하게 작성해보세요</span>
        </div>

        <form onSubmit={handleSubmit} className="edit-form" id="memo-edit-form">
          <div className="edit-input-group">
            <label htmlFor="memo-edit-input" className="edit-label">
              <Edit3 size={15} />
              메모 내용
            </label>
            <div className="edit-textarea-container">
              <textarea
                ref={inputRef}
                id="memo-edit-input"
                className="edit-textarea"
                rows={3}
                value={content}
                onChange={(e) => {
                  if (e.target.value.length <= MAX_LENGTH) {
                    setContent(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }
                }}
                maxLength={MAX_LENGTH}
                placeholder="수정할 한줄 메모 내용을 입력하세요..."
                disabled={isLoading}
              />
              <div className="edit-textarea-footer">
                <span className={`char-counter ${content.length >= MAX_LENGTH ? 'max' : ''}`}>
                  {content.length} / {MAX_LENGTH}
                </span>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="form-error">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 수정페이지 하단 버튼: 수정, 취소 */}
          <div className="edit-bottom-actions" id="edit-bottom-actions">
            <button
              type="button"
              id="btn-edit-cancel"
              className="btn btn-secondary action-btn"
              onClick={onCancel}
              disabled={isLoading}
              title="수정 취소 후 상세페이지 이동"
            >
              <X size={17} />
              <span>취소</span>
            </button>

            <button
              type="submit"
              id="btn-edit-submit"
              className="btn btn-primary action-btn"
              disabled={isLoading || !content.trim()}
              title="메모 수정 완료"
            >
              <Check size={17} />
              <span>수정</span>
            </button>
          </div>
        </form>
      </article>
    </div>
  );
}
