import React, { useState, useMemo } from 'react';
import {
  Megaphone,
  Search,
  Plus,
  Calendar,
  Eye,
  CheckCircle2,
  Pin,
  Clock,
  Filter,
  Users,
  Building,
  Tag
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { Announcement } from '../../types';

export const AnnouncementsModule: React.FC = () => {
  const {
    announcements,
    currentRole,
    currentUser,
    createAnnouncement,
    markAnnouncementAsRead
  } = useDorm();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [filterActiveOnly, setFilterActiveOnly] = useState(true);
  const [viewingAnn, setViewingAnn] = useState<Announcement | null>(null);

  // Create Announcement Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newAnn, setNewAnn] = useState({
    title: '',
    category: 'CHUNG' as Announcement['category'],
    categoryLabel: 'Thông báo chung',
    content: '',
    publishDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    isPinned: false,
    author: currentUser?.fullName || 'Ban Quản lý KTX',
    targetAudience: 'ALL' as Announcement['targetAudience']
  });

  const categoryLabels: Record<Announcement['category'], string> = {
    CHUNG: 'Thông báo chung',
    AN_NINH: 'An ninh & PCCC',
    LỊCH_HOẠT_ĐỘNG: 'Lịch hoạt động KTX',
    BẢO_TRÌ: 'Bảo trì hạ tầng'
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter(a => {
      if (filterActiveOnly && a.expiryDate < todayStr) return false;
      if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = a.title.toLowerCase().includes(q);
        const matchContent = a.content.toLowerCase().includes(q);
        if (!matchTitle && !matchContent) return false;
      }
      return true;
    });
  }, [announcements, filterActiveOnly, selectedCategory, searchQuery, todayStr]);

  const handleOpenDetail = (ann: Announcement) => {
    setViewingAnn(ann);
    if (currentRole === 'STUDENT' && currentUser) {
      markAnnouncementAsRead(ann.id, currentUser.id);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnn.title.trim() || !newAnn.content.trim()) return;

    createAnnouncement({
      title: newAnn.title.trim(),
      category: newAnn.category,
      categoryLabel: categoryLabels[newAnn.category],
      content: newAnn.content.trim(),
      publishDate: newAnn.publishDate,
      expiryDate: newAnn.expiryDate,
      isPinned: newAnn.isPinned,
      author: currentUser?.fullName || 'Ban Quản lý KTX',
      targetAudience: newAnn.targetAudience
    });

    setIsCreateModalOpen(false);
    setNewAnn({
      title: '',
      category: 'CHUNG',
      categoryLabel: 'Thông báo chung',
      content: '',
      publishDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      isPinned: false,
      author: currentUser?.fullName || 'Ban Quản lý KTX',
      targetAudience: 'ALL'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Quản lý Bảng tin Thông báo & Tin tức KTX
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Thông tin điều hành, an ninh PCCC, lịch bảo trì và nội quy sinh hoạt chung
          </p>
        </div>

        {currentRole === 'ADMIN' && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Đăng thông báo mới</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tiêu đề hoặc nội dung thông báo..."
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
            <option value="ALL">Tất cả danh mục</option>
            <option value="CHUNG">Thông báo chung</option>
            <option value="AN_NINH">An ninh - PCCC</option>
            <option value="BẢO_TRÌ">Bảo trì hạ tầng</option>
            <option value="LỊCH_HOẠT_ĐỘNG">Lịch hoạt động</option>
          </select>

          <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer bg-slate-50 px-2.5 py-2 rounded-lg border border-slate-200">
            <input
              type="checkbox"
              checked={filterActiveOnly}
              onChange={e => setFilterActiveOnly(e.target.checked)}
              className="rounded text-blue-600"
            />
            <span>Còn hiệu lực</span>
          </label>
        </div>
      </div>

      {/* Announcements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAnnouncements.map(ann => {
          const isExpired = ann.expiryDate < todayStr;
          const isRead = currentUser ? ann.readBy.includes(currentUser.id) : false;

          return (
            <div
              key={ann.id}
              onClick={() => handleOpenDetail(ann)}
              className={`bg-white rounded-xl border p-5 shadow-xs flex flex-col justify-between cursor-pointer hover:shadow-md transition-all ${
                ann.isPinned ? 'border-blue-400 ring-1 ring-blue-400/20' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                    {ann.categoryLabel}
                  </span>

                  <div className="flex items-center gap-1">
                    {ann.isPinned && (
                      <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                        <Pin className="w-3 h-3" />
                        Ghim
                      </span>
                    )}
                    {currentRole === 'STUDENT' && isRead && (
                      <span className="text-[10px] font-medium text-emerald-600 flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" />
                        Đã đọc
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-sm leading-snug hover:text-blue-600 transition-colors">
                  {ann.title}
                </h3>

                <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                  {ann.content}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-mono">{ann.publishDate}</span>
                <span>{ann.author}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* View Detail Modal */}
      {viewingAnn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 p-6 animate-in fade-in">
            <div className="flex justify-between items-start gap-3 pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  {viewingAnn.categoryLabel}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-2">
                  {viewingAnn.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Đăng bởi: <strong>{viewingAnn.author}</strong> ngày {viewingAnn.publishDate} · Hết hạn: {viewingAnn.expiryDate}
                </p>
              </div>
              <button
                onClick={() => setViewingAnn(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="py-4 text-xs text-slate-700 leading-relaxed space-y-3">
              <div className="whitespace-pre-line bg-slate-50 p-4 rounded-lg border border-slate-100">
                {viewingAnn.content}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Phạm vi: {viewingAnn.targetAudience === 'ALL' ? 'Toàn bộ sinh viên 2 tòa' : viewingAnn.targetAudience}</span>
                <span>{viewingAnn.readBy.length} lượt sinh viên đã đọc</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setViewingAnn(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Announcement Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Soạn thảo Thông báo Ban Quản lý mới
            </h3>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tiêu đề thông báo *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Lịch tổng kiểm tra an toàn điện..."
                  value={newAnn.title}
                  onChange={e => setNewAnn({ ...newAnn, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Danh mục</label>
                  <select
                    value={newAnn.category}
                    onChange={e => setNewAnn({ ...newAnn, category: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="CHUNG">Thông báo chung</option>
                    <option value="AN_NINH">An ninh & PCCC</option>
                    <option value="BẢO_TRÌ">Bảo trì hạ tầng</option>
                    <option value="LỊCH_HOẠT_ĐỘNG">Lịch hoạt động</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Đối tượng tiếp nhận</label>
                  <select
                    value={newAnn.targetAudience}
                    onChange={e => setNewAnn({ ...newAnn, targetAudience: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="ALL">Toàn bộ KTX (Tòa 1 & Tòa 2)</option>
                    <option value="TOA_A">Chỉ riêng Tòa Nhà 1</option>
                    <option value="TOA_B">Chỉ riêng Tòa Nhà 2</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngày đăng</label>
                  <input
                    type="date"
                    value={newAnn.publishDate}
                    onChange={e => setNewAnn({ ...newAnn, publishDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngày hết hạn hiển thị</label>
                  <input
                    type="date"
                    value={newAnn.expiryDate}
                    onChange={e => setNewAnn({ ...newAnn, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nội dung chi tiết *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Nhập nội dung đầy đủ của thông báo..."
                  value={newAnn.content}
                  onChange={e => setNewAnn({ ...newAnn, content: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pinNotice"
                  checked={newAnn.isPinned}
                  onChange={e => setNewAnn({ ...newAnn, isPinned: e.target.checked })}
                  className="rounded text-blue-600"
                />
                <label htmlFor="pinNotice" className="text-slate-700 font-medium cursor-pointer">
                  Ghim lên đầu bảng tin
                </label>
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
                  Đăng thông báo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
