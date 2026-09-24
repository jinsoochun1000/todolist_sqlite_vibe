import React, { useEffect } from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';

export default function DeleteModal({ isOpen, memo, onConfirm, onCancel, isDeleting }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen || !memo) return null;

  return (
    <div className="modal-backdrop fade-in" onClick={onCancel} id="delete-modal-backdrop">
      <div 
        className="modal-container" 
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button className="modal-close-btn" onClick={onCancel} title="닫기">
          <X size={18} />
        </button>

        <div className="modal-icon-wrapper">
          <Trash2 size={28} className="modal-icon-trash" />
        </div>

        <h3 id="modal-title" className="modal-title">메모를 삭제하시겠습니까?</h3>
        
        <p className="modal-desc">
          삭제된 메모는 SQLite 데이터베이스에서 영구적으로 제거되며 복구할 수 없습니다.
        </p>

        <div className="modal-memo-preview">
          <span className="preview-label">삭제 대상 메모 (#{memo.id}):</span>
          <p className="preview-text">"{memo.content}"</p>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary modal-btn"
            onClick={onCancel}
            disabled={isDeleting}
            id="btn-modal-cancel"
          >
            취소
          </button>
          <button
            type="button"
            className="btn btn-danger modal-btn"
            onClick={onConfirm}
            disabled={isDeleting}
            id="btn-modal-delete-confirm"
          >
            {isDeleting ? '삭제 중...' : '삭제하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
