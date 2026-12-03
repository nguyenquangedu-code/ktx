import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Building,
  Bed,
  User,
  Wrench,
  Megaphone,
  MessageSquareQuote,
  Plus,
  CheckCircle2,
  Clock,
  Send,
  Phone,
  Mail,
  Edit3,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { ProfileChangeRequest } from '../../types';

export const StudentPortalModule: React.FC = () => {
  const {
    currentUser,
    students,
    rooms,
    beds,
    maintenanceTickets,
    announcements,
    feedbackTickets,
    profileRequests,
    createStudentProfileRequest,
    createMaintenanceTicket,
    updateTicketStatus,
    createFeedback,
    setActiveTab
  } = useDorm();

  // Active student record matching logged-in user
  const currentStudent = useMemo(() => {
    if (!currentUser) return students[0];
    return (
      students.find(s => s.studentCode === currentUser.username || s.id === currentUser.id) ||
      students[0]
    );
  }, [students, currentUser]);

  // Current room & bed
  const currentRoom = useMemo(() => {
    if (!currentStudent?.currentRoomId) return null;
    return rooms.find(r => r.id === currentStudent.currentRoomId) || null;
  }, [rooms, currentStudent]);

  // Roommates
  const roommates = useMemo(() => {
    if (!currentStudent?.currentRoomId) return [];
    return students.filter(
      s => s.currentRoomId === currentStudent.currentRoomId && s.id !== currentStudent.id && s.status === 'ACTIVE'
    );
  }, [students, currentStudent]);

  // Student's maintenance tickets
  const myTickets = useMemo(() => {
    return maintenanceTickets.filter(
      t => t.studentCode === currentStudent.studentCode || t.studentId === currentStudent.id
    );
  }, [maintenanceTickets, currentStudent]);

  // Student's feedbacks
  const myFeedbacks = useMemo(() => {
    return feedbackTickets.filter(
      f => f.studentCode === currentStudent.studentCode || f.studentId === currentStudent.id
    );
  }, [feedbackTickets, currentStudent]);

  // Profile update request modal
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [newPhone, setNewPhone] = useState(currentStudent.phone);
  const [newEmail, setNewEmail] = useState(currentStudent.email);
  const [emergencyPhone, setEmergencyPhone] = useState(currentStudent.emergencyContact.phone);
  const [changeReason, setChangeReason] = useState('');

  // Quick report modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportAsset, setReportAsset] = useState('Quạt trần');
  const [reportIssue, setReportIssue] = useState('Kêu to / Rung lắc');
  const [reportDesc, setReportDesc] = useState('');

  const handleProfileRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!changeReason.trim()) return;

    createStudentProfileRequest(
      currentStudent.id,
      {
        phone: newPhone !== currentStudent.phone ? newPhone : undefined,
        email: newEmail !== currentStudent.email ? newEmail : undefined,
        emergencyContactPhone:
          emergencyPhone !== currentStudent.emergencyContact.phone ? emergencyPhone : undefined
      },
      changeReason.trim()
    );

    setIsProfileModalOpen(false);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDesc.trim() || !currentRoom) return;

    createMaintenanceTicket({
      roomId: currentRoom.id,
      bedNumber: currentStudent.currentBedNumber,
      assetCategory: 'Thiết bị phòng',
      assetName: reportAsset,
      issueType: reportIssue,
      description: reportDesc.trim(),
      priority: 'NORMAL'
    });

    setIsReportModalOpen(false);
    setReportDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-xl p-5 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-100 border border-emerald-400/30">
              Cổng thông tin Sinh viên
            </span>
            <span className="text-xs text-blue-200">
              Mã SV: {currentStudent.studentCode}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Xin chào, {currentStudent.fullName}!
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1">
            Khoa {currentStudent.faculty} · Lớp {currentStudent.academicClass} · Vị trí: Phòng {currentStudent.currentRoomCode || 'Chưa xếp'} (Giường {currentStudent.currentBedNumber || '---'})
          </p>
        </div>

        <div className="flex sm:flex-col gap-2 shrink-0">
          <button
            onClick={() => setIsReportModalOpen(true)}
            className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-blue-900 bg-white hover:bg-blue-50 rounded-lg shadow-sm transition-colors whitespace-nowrap"
          >
            <Wrench className="w-4 h-4 text-blue-600" />
            <span>Báo hỏng thiết bị</span>
          </button>
          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600/60 hover:bg-blue-600 rounded-lg border border-white/20 transition-colors whitespace-nowrap"
          >
            <Edit3 className="w-4 h-4" />
            <span>Cập nhật SĐT / Email</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Room & Bed Details (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* My Room & Bed Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-mono font-bold text-sm">
                  {currentStudent.currentRoomCode || 'KTX'}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Phòng {currentStudent.currentRoomCode} — Giường {currentStudent.currentBedNumber}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {currentRoom?.buildingId === 'T1' ? 'Tòa Nhà 1 (Khu A)' : 'Tòa Nhà 2 (Khu B)'} · Tầng {currentRoom?.floorNumber}
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                ĐANG LƯU TRÚ
              </span>
            </div>

            {/* Room info grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div>
                <span className="text-slate-500 block">Ngày nhận phòng:</span>
                <span className="font-semibold text-slate-900 font-mono">
                  {currentStudent.checkInDate || '2025-09-05'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Thời hạn dự kiến:</span>
                <span className="font-semibold text-slate-900 font-mono">
                  {currentStudent.expectedCheckOutDate || '2026-06-30'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Sức chứa phòng:</span>
                <span className="font-bold text-blue-700 font-mono">
                  {currentRoom?.totalApprovedBeds || 8} giường
                </span>
              </div>
            </div>

            {/* Roommates in same room */}
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Các bạn cùng phòng ({roommates.length} bạn)
              </h4>

              <div className="divide-y divide-slate-100 text-xs">
                {roommates.map(mate => (
                  <div key={mate.id} className="py-2 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{mate.fullName}</p>
                      <p className="text-[11px] text-slate-500">
                        {mate.academicClass} · Khoa {mate.faculty}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                      Giường {mate.currentBedNumber}
                    </span>
                  </div>
                ))}
                {roommates.length === 0 && (
                  <p className="text-slate-400 italic text-xs py-2">Chưa có bạn cùng phòng</p>
                )}
              </div>
            </div>
          </div>

          {/* My Maintenance Tickets Progress */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Tiến độ Phiếu Báo hỏng Thiết bị của bạn ({myTickets.length})
                </h3>
              </div>

              <button
                onClick={() => setIsReportModalOpen(true)}
                className="text-xs text-blue-700 font-semibold hover:underline"
              >
                + Báo hỏng mới
              </button>
            </div>

            <div className="space-y-3">
              {myTickets.map(ticket => (
                <div key={ticket.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-blue-700">{ticket.ticketCode}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      ticket.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : ticket.status === 'AWAITING_ACCEPTANCE'
                        ? 'bg-teal-100 text-teal-800'
                        : ticket.status === 'IN_PROGRESS'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {ticket.status === 'COMPLETED'
                        ? 'Đã sửa xong'
                        : ticket.status === 'AWAITING_ACCEPTANCE'
                        ? 'Chờ nghiệm thu'
                        : ticket.status === 'IN_PROGRESS'
                        ? 'Đang sửa'
                        : 'Đã gửi'}
                    </span>
                  </div>

                  <p className="font-semibold text-slate-900">
                    {ticket.assetName}: {ticket.issueType}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {ticket.description}
                  </p>

                  {/* Technician info if assigned */}
                  {ticket.assignedTechnician && (
                    <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                      Thợ phụ trách: <strong>{ticket.assignedTechnician}</strong>
                    </div>
                  )}

                  {/* Confirm Acceptance by Student if Awaiting Acceptance */}
                  {ticket.status === 'AWAITING_ACCEPTANCE' && (
                    <div className="pt-2">
                      <button
                        onClick={() =>
                          updateTicketStatus(
                            ticket.id,
                            'COMPLETED',
                            'Sinh viên xác nhận thiết bị đã được sửa chữa hoạt động tốt'
                          )
                        }
                        className="w-full py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Xác nhận thiết bị đã dùng tốt</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {myTickets.length === 0 && (
                <p className="text-slate-400 italic text-xs py-3 text-center">
                  Phòng ở không có sự cố kỹ thuật nào đang báo sửa.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Profile & Announcements (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* My Profile Summary */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              <span>Thông tin Cá nhân & Liên hệ</span>
            </h3>

            <div className="space-y-2 text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Mã sinh viên:</span>
                <span className="font-mono font-bold text-blue-700">{currentStudent.studentCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Số điện thoại:</span>
                <span className="font-mono">{currentStudent.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email:</span>
                <span className="truncate max-w-[180px]">{currentStudent.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Người liên hệ khẩn cấp:</span>
                <span>{currentStudent.emergencyContact.name} ({currentStudent.emergencyContact.relationship})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">SĐT phụ huynh:</span>
                <span className="font-mono">{currentStudent.emergencyContact.phone}</span>
              </div>
            </div>

            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="w-full mt-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Gửi yêu cầu cập nhật thông tin</span>
            </button>
          </div>

          {/* Announcements for students */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-blue-600" />
                <span>Thông báo KTX dành cho bạn</span>
              </h3>
              <button
                onClick={() => setActiveTab('announcements')}
                className="text-blue-700 hover:underline text-[11px]"
              >
                Xem tất cả
              </button>
            </div>

            <div className="space-y-2.5">
              {announcements.slice(0, 3).map(ann => (
                <div key={ann.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <p className="font-semibold text-slate-900 line-clamp-1">{ann.title}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{ann.content}</p>
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">{ann.publishDate}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Update Request Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Yêu cầu Cập nhật Thông tin Hồ sơ
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Theo quy định, yêu cầu sẽ được Ban Quản lý ký túc xá kiểm tra và phê duyệt.
            </p>

            <form onSubmit={handleProfileRequestSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Số điện thoại mới</label>
                <input
                  type="tel"
                  required
                  value={newPhone}
                  onChange={e => setNewPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email mới</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">SĐT Phụ huynh / Khẩn cấp</label>
                <input
                  type="tel"
                  required
                  value={emergencyPhone}
                  onChange={e => setEmergencyPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Lý do thay đổi *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="VD: Chuyển mạng giữ số / Phụ huynh đổi số mới..."
                  value={changeReason}
                  onChange={e => setChangeReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                >
                  Gửi yêu cầu duyệt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Report Maintenance Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Báo hỏng Thiết bị Phòng {currentStudent.currentRoomCode}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Kỹ thuật viên KTX sẽ nhận thông báo và hỗ trợ sửa chữa
            </p>

            <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tên thiết bị hư hỏng</label>
                <select
                  value={reportAsset}
                  onChange={e => setReportAsset(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Quạt trần">Quạt trần</option>
                  <option value="Bình nước nóng">Bình nước nóng</option>
                  <option value="Vòi sen / Ống nước">Vòi sen / Ống nước</option>
                  <option value="Bóng đèn chiếu sáng">Bóng đèn chiếu sáng</option>
                  <option value="Khóa cửa phòng">Khóa cửa phòng</option>
                  <option value="Bàn ghế / Giường">Bàn ghế / Giường học</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hiện tượng sự cố</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Không quay, Rò rỉ nước, Cháy chập..."
                  value={reportIssue}
                  onChange={e => setReportIssue(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mô tả cụ thể *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Ghi rõ tình trạng để thợ chuẩn bị đồ nghề thích hợp..."
                  value={reportDesc}
                  onChange={e => setReportDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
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
