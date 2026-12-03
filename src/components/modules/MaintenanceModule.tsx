import React, { useState, useMemo } from 'react';
import {
  Wrench,
  Search,
  Filter,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  ChevronRight,
  Phone,
  MessageSquare,
  History,
  ShieldCheck,
  RotateCcw,
  XCircle,
  FileCheck
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { MaintenanceTicket, TicketStatus, TicketPriority } from '../../types';

export const MaintenanceModule: React.FC = () => {
  const {
    maintenanceTickets,
    rooms,
    currentRole,
    currentUser,
    updateTicketStatus,
    createMaintenanceTicket
  } = useDorm();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    maintenanceTickets[0]?.id || null
  );

  // Status Update Dialog state
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState<TicketStatus>('ASSIGNED');
  const [statusComment, setStatusComment] = useState('');
  const [technicianName, setTechnicianName] = useState('Thân Đức Hiếu (Thợ điện)');
  const [technicianPhone, setTechnicianPhone] = useState('0912987654');

  const dormElectricians = [
    { name: 'Thân Đức Hiếu (Thợ điện)', phone: '0912987654', role: 'Thợ điện chính' },
    { name: 'Nguyễn Văn Hương (Thợ điện)', phone: '0903456789', role: 'Thợ điện & Bảo trì' }
  ];

  // Create Ticket Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    roomId: rooms[0]?.id || '',
    bedNumber: 'G01',
    assetCategory: 'Thiết bị điện',
    assetName: 'Quạt trần',
    issueType: 'Kêu to / Rung lắc',
    description: '',
    priority: 'NORMAL' as TicketPriority
  });

  // Filter tickets by role and search
  const visibleTickets = useMemo(() => {
    return maintenanceTickets.filter(t => {
      // Role constraint: Students only view their own tickets
      if (currentRole === 'STUDENT' && currentUser && t.studentId !== currentUser.id && t.studentCode !== currentUser.username) {
        return false;
      }
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = t.ticketCode.toLowerCase().includes(q);
        const matchRoom = t.roomCode.toLowerCase().includes(q);
        const matchAsset = t.assetName.toLowerCase().includes(q);
        const matchDesc = t.description.toLowerCase().includes(q);
        if (!matchCode && !matchRoom && !matchAsset && !matchDesc) return false;
      }
      return true;
    });
  }, [maintenanceTickets, currentRole, currentUser, statusFilter, priorityFilter, searchQuery]);

  // Selected Ticket
  const activeTicket = useMemo(() => {
    return maintenanceTickets.find(t => t.id === selectedTicketId) || null;
  }, [maintenanceTickets, selectedTicketId]);

  const handleOpenStatusDialog = (status: TicketStatus) => {
    setTargetStatus(status);
    setStatusComment('');
    setIsUpdateModalOpen(true);
  };

  const handleExecuteStatusUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;

    updateTicketStatus(
      activeTicket.id,
      targetStatus,
      statusComment || `Chuyển trạng thái sang ${targetStatus}`,
      targetStatus === 'ASSIGNED' ? technicianName : undefined,
      targetStatus === 'ASSIGNED' ? technicianPhone : undefined
    );

    setIsUpdateModalOpen(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.description.trim()) {
      alert('Vui lòng mô tả chi tiết sự cố hỏng hóc!');
      return;
    }

    const newTicket = createMaintenanceTicket({
      roomId: createForm.roomId,
      bedNumber: createForm.bedNumber,
      assetCategory: createForm.assetCategory,
      assetName: createForm.assetName,
      issueType: createForm.issueType,
      description: createForm.description.trim(),
      priority: createForm.priority
    });

    setSelectedTicketId(newTicket.id);
    setIsCreateModalOpen(false);
    setCreateForm({
      roomId: rooms[0]?.id || '',
      bedNumber: 'G01',
      assetCategory: 'Thiết bị điện',
      assetName: 'Quạt trần',
      issueType: 'Kêu to / Rung lắc',
      description: '',
      priority: 'NORMAL'
    });
  };

  const statusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'NEW':
        return <span className="bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded text-[10px]">MỚI TẠO</span>;
      case 'RECEIVED':
        return <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded text-[10px]">ĐÃ TIẾP NHẬN</span>;
      case 'ASSIGNED':
        return <span className="bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded text-[10px]">ĐÃ PHÂN CÔNG</span>;
      case 'IN_PROGRESS':
        return <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">ĐANG SỬA</span>;
      case 'AWAITING_ACCEPTANCE':
        return <span className="bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded text-[10px]">CHỜ NGHIỆM THU</span>;
      case 'COMPLETED':
        return <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">HOÀN TẤT</span>;
      case 'REJECTED':
        return <span className="bg-slate-200 text-slate-800 font-bold px-2 py-0.5 rounded text-[10px]">TỪ CHỐI</span>;
      case 'REOPENED':
        return <span className="bg-red-200 text-red-900 font-bold px-2 py-0.5 rounded text-[10px]">MỞ LẠI</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Quản lý Báo hỏng, Sửa chữa & Nghiệm thu
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Toàn trình 8 trạng thái: Mới tạo ➔ Tiếp nhận ➔ Phân công ➔ Đang sửa ➔ Chờ nghiệm thu ➔ Nghiệm thu hoàn tất
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Gửi báo hỏng thiết bị</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo Mã phiếu (SC-2026...), Phòng, Thiết bị hoặc nội dung..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="NEW">1. Mới tạo</option>
            <option value="RECEIVED">2. Đã tiếp nhận</option>
            <option value="ASSIGNED">3. Đã phân công</option>
            <option value="IN_PROGRESS">4. Đang sửa</option>
            <option value="AWAITING_ACCEPTANCE">5. Chờ nghiệm thu</option>
            <option value="COMPLETED">6. Hoàn tất</option>
          </select>

          <select
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Mọi mức ưu tiên</option>
            <option value="URGENT">Khẩn cấp</option>
            <option value="HIGH">Cao</option>
            <option value="NORMAL">Bình thường</option>
            <option value="LOW">Thấp</option>
          </select>
        </div>
      </div>

      {/* Main 2-Col View: Tickets List (5 cols) & Ticket Detail (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ticket List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex justify-between items-center px-1 text-xs text-slate-500">
            <span>Danh sách phiếu ({visibleTickets.length})</span>
            {currentRole === 'STUDENT' && (
              <span className="text-emerald-700 font-semibold">Chỉ hiển thị phiếu của bạn</span>
            )}
          </div>

          <div className="space-y-2.5">
            {visibleTickets.map(ticket => {
              const isSelected = selectedTicketId === ticket.id;

              return (
                <div
                  key={ticket.id}
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/20 ring-2 ring-blue-500/20 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-bold text-blue-700">
                      {ticket.ticketCode}
                    </span>
                    {statusBadge(ticket.status)}
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                    Phòng {ticket.roomCode} — {ticket.assetName}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                    {ticket.issueType}: {ticket.description}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-100">
                    <span>Gửi: {ticket.studentName}</span>
                    <span className="font-mono">{ticket.createdAt.split(' ')[0]}</span>
                  </div>
                </div>
              );
            })}

            {visibleTickets.length === 0 && (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
                Không tìm thấy phiếu sửa chữa nào
              </div>
            )}
          </div>
        </div>

        {/* Ticket Detailed Lifecycle Panel */}
        <div className="lg:col-span-7">
          {activeTicket ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
              {/* Ticket Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-blue-700">
                      {activeTicket.ticketCode}
                    </span>
                    {statusBadge(activeTicket.status)}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    Phòng {activeTicket.roomCode} — {activeTicket.assetName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Người gửi: <strong>{activeTicket.studentName}</strong> ({activeTicket.studentCode}) · SĐT: {activeTicket.studentPhone}
                  </p>
                </div>

                {/* Priority */}
                <div className="text-right">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    activeTicket.priority === 'URGENT'
                      ? 'bg-red-100 text-red-800'
                      : activeTicket.priority === 'HIGH'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    Ưu tiên: {activeTicket.priority === 'URGENT' ? 'Khẩn' : activeTicket.priority === 'HIGH' ? 'Cao' : 'Thường'}
                  </span>
                  <p className="text-[11px] text-slate-400 font-mono mt-1">
                    Tạo lúc: {activeTicket.createdAt}
                  </p>
                </div>
              </div>

              {/* Issue Description */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Phân loại sự cố: <strong className="text-slate-900">{activeTicket.issueType}</strong></span>
                  <span>Danh mục: <strong className="text-slate-900">{activeTicket.assetCategory}</strong></span>
                </div>
                <p className="text-slate-800 leading-relaxed pt-1">
                  <strong>Mô tả chi tiết:</strong> {activeTicket.description}
                </p>
                {activeTicket.assignedTechnician && (
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-slate-700">
                    <span>Thợ kỹ thuật phân công: <strong className="text-blue-800">{activeTicket.assignedTechnician}</strong></span>
                    <span className="font-mono">SĐT: {activeTicket.technicianPhone || '0912987654'}</span>
                  </div>
                )}
              </div>

              {/* Admin Action Workflow Buttons (Only Admin or student confirming) */}
              {currentRole === 'ADMIN' && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">Thao tác chuyển bước tiến độ xử lý:</p>
                  <div className="flex flex-wrap gap-2">
                    {activeTicket.status === 'NEW' && (
                      <button
                        onClick={() => handleOpenStatusDialog('RECEIVED')}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                      >
                        Tiếp nhận phiếu
                      </button>
                    )}

                    {(activeTicket.status === 'NEW' || activeTicket.status === 'RECEIVED') && (
                      <button
                        onClick={() => handleOpenStatusDialog('ASSIGNED')}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
                      >
                        Phân công thợ sửa
                      </button>
                    )}

                    {activeTicket.status === 'ASSIGNED' && (
                      <button
                        onClick={() => handleOpenStatusDialog('IN_PROGRESS')}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors"
                      >
                        Chuyển sang "Đang sửa"
                      </button>
                    )}

                    {activeTicket.status === 'IN_PROGRESS' && (
                      <button
                        onClick={() => handleOpenStatusDialog('AWAITING_ACCEPTANCE')}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
                      >
                        Báo xong ➔ Chờ nghiệm thu
                      </button>
                    )}

                    {activeTicket.status === 'AWAITING_ACCEPTANCE' && (
                      <button
                        onClick={() => handleOpenStatusDialog('COMPLETED')}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Admin Xác nhận Nghiệm thu Hoàn tất</span>
                      </button>
                    )}

                    {activeTicket.status !== 'COMPLETED' && activeTicket.status !== 'REJECTED' && (
                      <button
                        onClick={() => handleOpenStatusDialog('REJECTED')}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        Từ chối phiếu
                      </button>
                    )}

                    {activeTicket.status === 'COMPLETED' && (
                      <button
                        onClick={() => handleOpenStatusDialog('REOPENED')}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Mở lại phiếu (Nếu lỗi tái phát)</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Status History Timeline */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <History className="w-4 h-4 text-slate-500" />
                  <span>Nhật ký Tiến độ & Lưu vết xử lý</span>
                </h4>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {activeTicket.history.map((h, idx) => (
                    <div key={idx} className="relative text-xs">
                      <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                      <div className="flex items-baseline justify-between">
                        <span className="font-bold text-slate-900">{h.statusLabel}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{h.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Thực hiện bởi: <strong>{h.updatedBy}</strong>
                      </p>
                      {h.comment && (
                        <p className="text-slate-700 bg-slate-50 p-2 rounded mt-1 border border-slate-100">
                          {h.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
              Chọn phiếu sửa chữa để xem quy trình xử lý
            </div>
          )}
        </div>
      </div>

      {/* Status Update Modal */}
      {isUpdateModalOpen && activeTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Cập nhật Trạng thái Phiếu {activeTicket.ticketCode}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Chuyển sang: <strong>{targetStatus}</strong>
            </p>

            <form onSubmit={handleExecuteStatusUpdate} className="space-y-3 text-xs">
              {targetStatus === 'ASSIGNED' && (
                <div className="space-y-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Chọn thợ điện phân công xử lý:
                    </label>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      {dormElectricians.map(elec => (
                        <button
                          key={elec.name}
                          type="button"
                          onClick={() => {
                            setTechnicianName(elec.name);
                            setTechnicianPhone(elec.phone);
                          }}
                          className={`p-2 rounded-lg border text-left transition-all ${
                            technicianName === elec.name
                              ? 'border-blue-600 bg-blue-50/80 ring-1 ring-blue-500 font-semibold text-blue-900'
                              : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <div className="font-bold text-xs">{elec.name}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">SĐT: {elec.phone}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Họ tên thợ điện / Đơn vị sửa</label>
                    <input
                      type="text"
                      required
                      value={technicianName}
                      onChange={e => setTechnicianName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Số điện thoại liên hệ</label>
                    <input
                      type="tel"
                      required
                      value={technicianPhone}
                      onChange={e => setTechnicianPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Ghi chú cập nhật tiến độ (Hiển thị cho SV & BQL)
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="VD: Đã thay thế linh kiện mới, thử điện an toàn..."
                  value={statusComment}
                  onChange={e => setStatusComment(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                >
                  Xác nhận cập nhật
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Ticket Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Gửi Phiếu Báo hỏng Thiết bị mới
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Kỹ thuật viên sẽ tiếp nhận và liên hệ kiểm tra trong vòng 24h
            </p>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phòng hỏng thiết bị *</label>
                  <select
                    value={createForm.roomId}
                    onChange={e => setCreateForm({ ...createForm, roomId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {rooms.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.roomCode} ({r.name})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mức độ ưu tiên</label>
                  <select
                    value={createForm.priority}
                    onChange={e => setCreateForm({ ...createForm, priority: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="NORMAL">Bình thường</option>
                    <option value="HIGH">Cao</option>
                    <option value="URGENT">Khẩn cấp (Cháy chập/Rò nước)</option>
                    <option value="LOW">Thấp</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tên thiết bị hỏng *</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Quạt trần số 1, Bình nước nóng, Ổ cắm điện..."
                    value={createForm.assetName}
                    onChange={e => setCreateForm({ ...createForm, assetName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Loại sự cố</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Không quay, Rò rỉ nước, Cháy chập..."
                    value={createForm.issueType}
                    onChange={e => setCreateForm({ ...createForm, issueType: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Mô tả cụ thể hiện tượng hư hỏng *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Mô tả chi tiết để thợ chuẩn bị dụng cụ phù hợp..."
                  value={createForm.description}
                  onChange={e => setCreateForm({ ...createForm, description: e.target.value })}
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
                  Gửi phiếu báo hỏng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
