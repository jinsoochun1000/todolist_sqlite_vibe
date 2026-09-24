import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import MemoList from './components/MemoList';
import MemoDetail from './components/MemoDetail';
import MemoEdit from './components/MemoEdit';
import DeleteModal from './components/DeleteModal';
import Toast from './components/Toast';
import { memoApi } from './api';
import './App.css';

export default function App() {
  // Navigation states: 'list' | 'detail' | 'edit'
  const [view, setView] = useState('list');
  const [memos, setMemos] = useState([]);
  const [selectedMemoId, setSelectedMemoId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDbConnected, setIsDbConnected] = useState(true);

  // Modal & Toast states
  const [deleteModalMemo, setDeleteModalMemo] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  // Dark / Light Theme
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('simplememo_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('simplememo_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Load memos from SQLite API
  const fetchAllMemos = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await memoApi.getAll();
      setMemos(data || []);
      setIsDbConnected(true);
    } catch (err) {
      console.error('Failed to load memos:', err);
      setIsDbConnected(false);
      showToast('SQLite 서버 연결 상태를 확인해주세요.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchAllMemos();
  }, [fetchAllMemos]);

  // 1. 등록 기능
  const handleCreateMemo = async (content) => {
    try {
      setIsLoading(true);
      const newMemo = await memoApi.create(content);
      setMemos((prev) => [newMemo, ...prev]);
      showToast('새로운 한줄 메모가 등록되었습니다. ✨');
      return true;
    } catch (err) {
      console.error(err);
      showToast(err.message || '메모 등록에 실패했습니다.', 'error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 2. 목록에서 선택 시 상세페이지 이동
  const handleSelectMemo = (memo) => {
    setSelectedMemoId(memo.id);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 3. 상세페이지 -> 목록 이동
  const handleGoToList = () => {
    setView('list');
    setSelectedMemoId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 4. 상세페이지 -> 수정페이지 전환
  const handleGoToEdit = () => {
    setView('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 5. 수정페이지 -> 수정 완료
  const handleUpdateMemo = async (id, updatedContent) => {
    try {
      setIsLoading(true);
      const updated = await memoApi.update(id, updatedContent);
      setMemos((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      showToast('메모가 성공적으로 수정되었습니다. ✏️');
      setView('detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      showToast(err.message || '메모 수정에 실패했습니다.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // 6. 수정페이지 -> 수정 취소
  const handleCancelEdit = () => {
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 7. 상세페이지 -> 삭제 버튼 클릭 (모달 오픈)
  const handleDeleteClick = (memo) => {
    setDeleteModalMemo(memo);
  };

  // 8. 삭제 확정 후 SQLite 삭제 및 목록페이지 이동
  const handleConfirmDelete = async () => {
    if (!deleteModalMemo) return;
    try {
      setIsDeleting(true);
      await memoApi.delete(deleteModalMemo.id);
      setMemos((prev) => prev.filter((m) => m.id !== deleteModalMemo.id));
      setDeleteModalMemo(null);
      showToast('메모가 삭제되었습니다. 🗑️');
      setView('list');
      setSelectedMemoId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      showToast(err.message || '메모 삭제에 실패했습니다.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const selectedMemo = memos.find((m) => m.id === selectedMemoId);

  return (
    <div className="app-container">
      {/* Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={Boolean(deleteModalMemo)}
        memo={deleteModalMemo}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModalMemo(null)}
        isDeleting={isDeleting}
      />

      {/* Header */}
      <Header
        isDark={isDark}
        onToggleTheme={toggleTheme}
        totalCount={memos.length}
        isDbConnected={isDbConnected}
      />

      {/* Main View Router */}
      <main className="app-main-content">
        {view === 'list' && (
          <MemoList
            memos={memos}
            onSelectMemo={handleSelectMemo}
            onCreateMemo={handleCreateMemo}
            isLoading={isLoading}
          />
        )}

        {view === 'detail' && (
          <MemoDetail
            memo={selectedMemo}
            onGoToList={handleGoToList}
            onGoToEdit={handleGoToEdit}
            onDeleteClick={handleDeleteClick}
          />
        )}

        {view === 'edit' && (
          <MemoEdit
            memo={selectedMemo}
            onUpdateMemo={handleUpdateMemo}
            onCancel={handleCancelEdit}
            isLoading={isLoading}
          />
        )}
      </main>
    </div>
  );
}
