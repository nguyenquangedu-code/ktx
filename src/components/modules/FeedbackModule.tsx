import React, { useState, useMemo } from 'react';
import {
  MessageSquareQuote,
  Search,
  Plus,
  Send,
  CheckCircle2,
  Clock,
  Shield,
  MessageCircle,
  Tag
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { FeedbackTicket } from '../../types';

export const FeedbackModule: React.FC = () => {
  const {
    feedbackTickets,
    currentRole,
    currentUser,
    createFeedback,
    respondFeedback
  } = useDorm();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    feedbackTickets[0]?.id || null
  );

  // New feedback modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<FeedbackTicket['category']>('VE_SINH');
  const [newContent, setNewContent] = useState('');

  // Admin response state
  const [responseText, setResponseText] = useState('');

  // Filter feedback
  const visibleFeedbacks = useMemo(() => {
    return feedbackTickets.filter(fb => {
      if (currentRole === 'STUDENT' && currentUser && fb.studentId !== currentUser.id && fb.studentCode !== currentUser.username) {
        return false;
      }
      if (selectedCategory !== 'ALL' && fb.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = fb.title.toLowerCase().includes(q);
        const matchContent = fb.content.toLowerCase().includes(q);
        if (!matchTitle && !matchContent) return false;
      }
      return true;
    });
  }, [feedbackTickets, currentRole, currentUser, selectedCategory, searchQuery]);

  const activeTicket = useMemo(() => {
    return feedbackTickets.find(f => f.id === selectedTicketId) || null;
  }, [feedbackTickets, selectedTicketId]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    createFeedback(newTitle.trim(), newCategory, newContent.trim());
    setIsCreateModalOpen(false);
    setNewTitle('');
    setNewContent('');
  };

  const handleResponseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !responseText.trim()) return;

    respondFeedback(activeTicket.id, responseText.trim());
    setResponseText('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Quản lý Phản hồi & Kiến nghị Sinh viên
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tiếp nhận tâm tư, phản ánh đời sống nội trú và đối thoại trực tiếp giữa BQL và Sinh viên
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Gửi ý kiến / kiến nghị mới</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tiêu đề kiến nghị hoặc nội dung phản ánh..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Tất cả chủ đề</option>
            <option value="VE_SINH">Vệ sinh & Môi trường</option>
            <option value="AN_NINH">An ninh & Trật tự</option>
            <option value="CO_SO_VAT_CHAT">Cơ sở vật chất</option>
            <option value="NOI_QUY">Nội quy lưu trú</option>
            <option value="KHAC">Chủ đề khác</option>
          </select>
        </div>
      </div>

      {/* 2-Col Feedback Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex justify-between items-center px-1 text-xs text-slate-500">
            <span>Danh sách kiến nghị ({visibleFeedbacks.length})</span>
            {currentRole === 'STUDENT' && (
              <span className="text-emerald-700 font-semibold">Chỉ hiển thị kiến nghị của bạn</span>
            )}
          </div>

          <div className="space-y-2.5">
            {visibleFeedbacks.map(fb => {
              const isSelected = selectedTicketId === fb.id;

              return (
                <div
                  key={fb.id}
                  onClick={() => setSelectedTicketId(fb.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/20 ring-2 ring-blue-500/20 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {fb.categoryLabel}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      fb.status === 'RESOLVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : fb.status === 'PROCESSING'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {fb.status === 'RESOLVED' ? 'Đã giải quyết' : fb.status === 'PROCESSING' ? 'Đang xử lý' : 'Chờ tiếp nhận'}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                    {fb.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                    {fb.content}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-100">
                    <span>{fb.studentName} (Phòng {fb.roomCode})</span>
                    <span className="font-mono">{fb.createdAt.split(' ')[0]}</span>
                  </div>
                </div>
              );
            })}

            {visibleFeedbacks.length === 0 && (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
                Không có kiến nghị nào trong danh mục này
              </div>
            )}
          </div>
        </div>

        {/* Right Detail & Response */}
        <div className="lg:col-span-7">
          {activeTicket ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
              <div className="pb-3 border-b border-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    {activeTicket.categoryLabel}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Gửi lúc: {activeTicket.createdAt}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-2">
                  {activeTicket.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Người gửi: <strong>{activeTicket.studentName}</strong> ({activeTicket.studentCode}) · Phòng: <strong>{activeTicket.roomCode}</strong>
                </p>
              </div>

              {/* Student Question Box */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs leading-relaxed text-slate-800 whitespace-pre-line">
                {activeTicket.content}
              </div>

              {/* Admin Response Box */}
              {activeTicket.adminResponse ? (
                <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-900 flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-blue-600" />
                      Ban Quản lý Ký túc xá phản hồi:
                    </span>
                    <span className="text-[11px] text-blue-700 font-mono">
                      {activeTicket.resolvedAt}
                    </span>
                  </div>
                  <p className="text-blue-950 leading-relaxed whitespace-pre-line">
                    {activeTicket.adminResponse}
                  </p>
                  <p className="text-[10px] text-blue-600 italic">
                    Người phụ trách: {activeTicket.respondedBy || 'Ban Quản trị'}
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Ý kiến đang chờ Ban Quản lý tiếp nhận và xử lý.</span>
                </div>
              )}

              {/* Admin Response Form */}
              {currentRole === 'ADMIN' && (
                <form onSubmit={handleResponseSubmit} className="pt-2 border-t border-slate-100 space-y-3">
                  <label className="block text-xs font-bold text-slate-800">
                    Phản hồi trực tiếp tới sinh viên:
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Nhập nội dung giải đáp, biện pháp xử lý của Ban Quản lý..."
                    value={responseText}
                    onChange={e => setResponseText(e.target.value)}
                    className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Gửi văn bản phản hồi & Đánh dấu xử lý</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
              Chọn một kiến nghị để xem chi tiết trao đổi
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Gửi Ý kiến & Phản ánh tới Ban Quản lý KTX
            </h3>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Chủ đề phản ánh</label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="VE_SINH">Vệ sinh môi trường</option>
                  <option value="AN_NINH">An ninh & Trật tự</option>
                  <option value="CO_SO_VAT_CHAT">Cơ sở vật chất</option>
                  <option value="NOI_QUY">Nội quy lưu trú</option>
                  <option value="KHAC">Khác</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tiêu đề kiến nghị *</label>
                <input
                  type="text"
                  required
                  placeholder="Tóm tắt ngắn gọn vấn đề cần góp ý..."
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nội dung chi tiết *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Mô tả cụ thể sự việc, thời gian, địa điểm để BQL kiểm tra..."
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                >
                  Gửi phản hồi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
