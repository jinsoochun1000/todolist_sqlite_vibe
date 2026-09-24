import React from 'react';
import { ArrowLeft, Edit3, Trash2, Calendar, Clock, Hash, Quote } from 'lucide-react';

export default function MemoDetail({ memo, onGoToList, onGoToEdit, onDeleteClick }) {
  if (!memo) {
    return (
      <div className="memo-detail-page fade-in">
        <div className="empty-state">
          <p>선택된 메모 정보를 불러올 수 없습니다.</p>
          <button className="btn btn-secondary mt-4" onClick={onGoToList}>
            <ArrowLeft size={16} />
            <span>목록으로 돌아가기</span>
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr.replace(' ', 'T'));
      if (isNaN(d.getTime())) return dateStr;
      
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const seconds = String(d.getSeconds()).padStart(2, '0');
      return `${year}년 ${month}월 ${day}일 ${hours}:${minutes}:${seconds}`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="memo-detail-page fade-in">
      {/* 상단 네비게이션 헤더 */}
      <div className="detail-top-nav">
        <button
          className="back-link-btn"
          onClick={onGoToList}
          title="목록 페이지로 이동"
          id="btn-detail-back"
        >
          <ArrowLeft size={18} />
          <span>목록으로 이동</span>
        </button>
        <span className="page-indicator-badge">메모 상세 페이지</span>
      </div>

      {/* 메모 상세 본문 카드 */}
      <article className="detail-card" id="memo-detail-card">
        <div className="detail-card-header">
          <div className="detail-badge-group">
            <span className="memo-id-tag">
              <Hash size={13} />
              메모 번호 #{memo.id}
            </span>
            {memo.updated_at && memo.updated_at !== memo.created_at && (
              <span className="memo-status-tag">수정 완료됨</span>
            )}
          </div>
        </div>

        {/* 한줄 메모 본문 */}
        <div className="detail-content-area">
          <div className="quote-icon-decor">
            <Quote size={28} />
          </div>
          <blockquote className="detail-memo-text" id="detail-memo-content">
            {memo.content}
          </blockquote>
        </div>

        {/* 메타데이터 정보 영역 */}
        <div className="detail-meta-grid">
          <div className="meta-card">
            <div className="meta-icon">
              <Calendar size={16} />
            </div>
            <div className="meta-info">
              <span className="meta-label">등록 일시</span>
              <span className="meta-value">{formatDate(memo.created_at)}</span>
            </div>
          </div>

          <div className="meta-card">
            <div className="meta-icon">
              <Clock size={16} />
            </div>
            <div className="meta-info">
              <span className="meta-label">최종 수정 일시</span>
              <span className="meta-value">{formatDate(memo.updated_at || memo.created_at)}</span>
            </div>
          </div>
        </div>

        {/* 상세페이지 하단 버튼 영역: 목록, 수정, 삭제 */}
        <div className="detail-bottom-actions" id="detail-bottom-actions">
          <button
            type="button"
            id="btn-detail-list"
            className="btn btn-secondary action-btn"
            onClick={onGoToList}
            title="목록페이지 이동"
          >
            <ArrowLeft size={17} />
            <span>목록</span>
          </button>

          <div className="action-right-group">
            <button
              type="button"
              id="btn-detail-edit"
              className="btn btn-primary action-btn"
              onClick={onGoToEdit}
              title="수정페이지 전환"
            >
              <Edit3 size={17} />
              <span>수정</span>
            </button>

            <button
              type="button"
              id="btn-detail-delete"
              className="btn btn-danger action-btn"
              onClick={() => onDeleteClick(memo)}
              title="메모 삭제 후 목록 이동"
            >
              <Trash2 size={17} />
              <span>삭제</span>
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
