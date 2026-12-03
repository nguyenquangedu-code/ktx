import React, { useState, useMemo } from 'react';
import {
  ArrowLeftRight,
  User,
  Building,
  Bed,
  CheckCircle2,
  AlertTriangle,
  History,
  Search,
  Calendar,
  FileText,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';

export const RoomTransferModule: React.FC = () => {
  const {
    students,
    rooms,
    beds,
    transferRecords,
    transferStudent,
    currentUser
  } = useDorm();

  // Active students only
  const activeStudents = useMemo(() => {
    return students.filter(s => s.status === 'ACTIVE');
  }, [students]);

  // Transfer Wizard State
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [targetRoomId, setTargetRoomId] = useState<string>('');
  const [targetBedId, setTargetBedId] = useState<string>('');
  const [transferReason, setTransferReason] = useState<string>('');
  const [transferDate, setTransferDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [searchStudentTerm, setSearchStudentTerm] = useState('');
  const [historySearchTerm, setHistorySearchTerm] = useState('');

  // Selected student details
  const selectedStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId) || null;
  }, [students, selectedStudentId]);

  // Current room & bed of selected student
  const currentRoom = useMemo(() => {
    if (!selectedStudent?.currentRoomId) return null;
    return rooms.find(r => r.id === selectedStudent.currentRoomId) || null;
  }, [rooms, selectedStudent]);

  // Target room details
  const targetRoom = useMemo(() => {
    if (!targetRoomId) return null;
    return rooms.find(r => r.id === targetRoomId) || null;
  }, [rooms, targetRoomId]);

  // Target room vacant beds
  const availableTargetBeds = useMemo(() => {
    if (!targetRoomId) return [];
    return beds.filter(b => b.roomId === targetRoomId && b.status === 'VACANT');
  }, [beds, targetRoomId]);

  // Target bed details
  const targetBed = useMemo(() => {
    if (!targetBedId) return null;
    return beds.find(b => b.id === targetBedId) || null;
  }, [beds, targetBedId]);

  // Validation checks
  const validation = useMemo(() => {
    if (!selectedStudent) return { valid: false, message: 'Vui lòng chọn sinh viên cần chuyển' };
    if (!targetRoom) return { valid: false, message: 'Vui lòng chọn phòng đích' };
    if (targetRoom.type !== 'STUDENT') {
      return { valid: false, message: 'Không thể chuyển vào phòng quản lý hoặc phòng phi sinh viên!' };
    }
    if (targetRoom.status !== 'ACTIVE') {
      return { valid: false, message: `Phòng ${targetRoom.roomCode} đang trong trạng thái bảo trì hoặc tạm ngưng!` };
    }
    if (targetRoom.gender !== 'ALL' && targetRoom.gender !== selectedStudent.gender) {
      return {
        valid: false,
        message: `Phòng ${targetRoom.roomCode} dành cho sinh viên ${targetRoom.gender === 'MALE' ? 'Nam' : 'Nữ'}, không phù hợp với sinh viên ${selectedStudent.fullName}!`
      };
    }
    if (!targetBed) return { valid: false, message: 'Vui lòng chọn giường trống trong phòng đích' };
    if (targetBed.status !== 'VACANT') {
      return { valid: false, message: 'Giường đích đã có người hoặc không sẵn sàng!' };
    }
    if (selectedStudent.currentRoomId === targetRoom.id && selectedStudent.currentBedId === targetBed.id) {
      return { valid: false, message: 'Sinh viên đang ở đúng vị trí này!' };
    }
    if (!transferReason.trim()) {
      return { valid: false, message: 'Vui lòng nhập lý do chuyển phòng cụ thể' };
    }

    return { valid: true, message: 'Đầy đủ điều kiện chuyển phòng' };
  }, [selectedStudent, targetRoom, targetBed, transferReason]);

  const handleExecuteTransfer = () => {
    if (!validation.valid || !selectedStudent || !targetRoom || !targetBed) {
      alert(validation.message);
      return;
    }

    const confirmMsg = `Xác nhận chuyển sinh viên ${selectedStudent.fullName} (${selectedStudent.studentCode})\nTừ: ${selectedStudent.currentRoomCode || 'Chưa xếp'} - ${selectedStudent.currentBedNumber || '---'}\nĐến: ${targetRoom.roomCode} - ${targetBed.bedNumber}\nLý do: ${transferReason}`;
    
    if (window.confirm(confirmMsg)) {
      const res = transferStudent(
        selectedStudent.id,
        targetRoom.id,
        targetBed.id,
        transferReason.trim()
      );

      if (res.success) {
        setSelectedStudentId('');
        setTargetRoomId('');
        setTargetBedId('');
        setTransferReason('');
      } else {
        alert(res.message);
      }
    }
  };

  // Filtered history
  const filteredHistory = useMemo(() => {
    if (!historySearchTerm.trim()) return transferRecords;
    const q = historySearchTerm.toLowerCase();
    return transferRecords.filter(t =>
      t.studentCode.toLowerCase().includes(q) ||
      t.studentName.toLowerCase().includes(q) ||
      t.fromRoomCode.toLowerCase().includes(q) ||
      t.toRoomCode.toLowerCase().includes(q)
    );
  }, [transferRecords, historySearchTerm]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Quy trình Quản lý Chuyển phòng Sinh viên
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Quy chuẩn 7 bước: Kiểm tra giới tính, phòng hoạt động, giường trống thực tế, đóng hồ sơ cũ và lưu vết kiểm toán
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Transfer Wizard Form (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <ArrowLeftRight className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Biểu mẫu Thiết lập Chuyển phòng
              </h3>
            </div>

            {/* Step 1: Select Student */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5 flex items-center justify-between">
                <span>1. Chọn sinh viên cần chuyển phòng:</span>
                <span className="text-[11px] text-slate-500 font-normal">
                  Tìm kiếm theo Mã SV hoặc Tên
                </span>
              </label>

              <div className="relative mb-2">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Lọc danh sách sinh viên..."
                  value={searchStudentTerm}
                  onChange={e => setSearchStudentTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <select
                value={selectedStudentId}
                onChange={e => {
                  setSelectedStudentId(e.target.value);
                  setTargetRoomId('');
                  setTargetBedId('');
                }}
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- Bấm chọn sinh viên cần chuyển --</option>
                {activeStudents
                  .filter(s => {
                    if (!searchStudentTerm.trim()) return true;
                    const q = searchStudentTerm.toLowerCase();
                    return s.studentCode.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || (s.currentRoomCode && s.currentRoomCode.toLowerCase().includes(q));
                  })
                  .slice(0, 50)
                  .map(s => (
                    <option key={s.id} value={s.id}>
                      [{s.studentCode}] {s.fullName} — Hiện ở: {s.currentRoomCode || 'Chưa xếp'} ({s.currentBedNumber || '---'}) · {s.gender === 'FEMALE' ? 'Nữ' : 'Nam'}
                    </option>
                  ))}
              </select>
            </div>

            {/* Selected Student Current Position Display */}
            {selectedStudent && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">
                    {selectedStudent.fullName} ({selectedStudent.studentCode})
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Khoa: {selectedStudent.faculty} · Lớp: {selectedStudent.academicClass} · Giới tính: <strong>{selectedStudent.gender === 'FEMALE' ? 'Nữ' : 'Nam'}</strong>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">Vị trí hiện tại</span>
                  <span className="font-bold font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 inline-block mt-0.5">
                    {selectedStudent.currentRoomCode || 'Chưa xếp'} - {selectedStudent.currentBedNumber || '---'}
                  </span>
                </div>
              </div>
            )}

            {/* Step 2: Target Room & Target Bed */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  2. Chọn phòng đích:
                </label>
                <select
                  disabled={!selectedStudent}
                  value={targetRoomId}
                  onChange={e => {
                    setTargetRoomId(e.target.value);
                    setTargetBedId('');
                  }}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <option value="">-- Chọn phòng đích --</option>
                  {rooms
                    .filter(r => r.type === 'STUDENT' && r.status === 'ACTIVE')
                    .map(r => {
                      const vBeds = beds.filter(b => b.roomId === r.id && b.status === 'VACANT').length;
                      const isGenderMatch = r.gender === 'ALL' || (selectedStudent && r.gender === selectedStudent.gender);
                      return (
                        <option
                          key={r.id}
                          value={r.id}
                          disabled={!isGenderMatch || vBeds === 0}
                        >
                          {r.roomCode} ({r.name}) - {r.gender === 'FEMALE' ? 'Nữ' : 'Nam'} - Còn {vBeds} giường trống {!isGenderMatch ? '(Khác giới tính)' : vBeds === 0 ? '(Đã đầy)' : ''}
                        </option>
                      );
                    })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  3. Chọn giường trống:
                </label>
                <select
                  disabled={!targetRoomId || availableTargetBeds.length === 0}
                  value={targetBedId}
                  onChange={e => setTargetBedId(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <option value="">
                    {availableTargetBeds.length === 0 ? '-- Hết giường trống --' : '-- Chọn giường trống --'}
                  </option>
                  {availableTargetBeds.map(b => (
                    <option key={b.id} value={b.id}>
                      Giường {b.bedNumber} (Đang trống)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 3: Date & Reason */}
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    4. Ngày chuyển hiệu lực:
                  </label>
                  <input
                    type="date"
                    value={transferDate}
                    onChange={e => setTransferDate(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Người duyệt thao tác:
                  </label>
                  <input
                    type="text"
                    disabled
                    value={currentUser?.fullName || 'Ban Quản trị KTX'}
                    className="w-full text-xs border border-slate-200 bg-slate-100 rounded-lg px-3 py-2 text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  5. Lý do chuyển phòng (Bắt buộc theo quy định KTX):
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="VD: Chuyển cùng lớp chuyên ngành để tiện học nhóm; Điều chuyển theo yêu cầu y tế/sức khỏe..."
                  value={transferReason}
                  onChange={e => setTransferReason(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Validation Feedback Banner */}
            <div className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
              validation.valid
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              {validation.valid ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              )}
              <span>{validation.message}</span>
            </div>

            {/* Submit Transfer Button */}
            <button
              disabled={!validation.valid}
              onClick={handleExecuteTransfer}
              className="w-full py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>Phê duyệt & Thực hiện Chuyển phòng</span>
            </button>
          </div>
        </div>

        {/* Right: Business Rules & Inspection (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Rules Checklist */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Quy tắc Nghiệp vụ Bắt buộc</span>
            </h3>

            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>Không cho phép xếp nhiều sinh viên vào cùng một giường trong cùng thời gian.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>Không cho phép chuyển vào phòng đang bảo trì hoặc tạm ngưng hoạt động.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>Không cho phép chuyển vào phòng Ban Quản lý.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>Bắt buộc đóng hồ sơ lưu trú cũ và mở hồ sơ mới cùng lúc để đảm bảo tính toàn vẹn.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>Bắt buộc ghi rõ lý do và tài khoản Admin phê duyệt vào nhật ký kiểm toán.</span>
              </li>
            </ul>
          </div>

          {/* Quick Target Room Status Preview */}
          {targetRoom && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-400 mb-2">
                Thông tin phòng đích: {targetRoom.roomCode}
              </h4>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tòa nhà & Tầng:</span>
                  <span className="font-semibold text-slate-800">
                    {targetRoom.buildingId === 'T1' ? 'Tòa 1' : 'Tòa 2'} - Tầng {targetRoom.floorNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Quy định giới tính:</span>
                  <span className="font-semibold text-slate-800">
                    {targetRoom.gender === 'FEMALE' ? 'Nữ' : 'Nam'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sức chứa phòng:</span>
                  <span className="font-bold font-mono text-slate-800">
                    {targetRoom.totalApprovedBeds} giường
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Số giường còn trống:</span>
                  <span className="font-bold font-mono text-emerald-600">
                    {availableTargetBeds.length} giường
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transfer History Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Nhật ký Lịch sử Chuyển phòng ({transferRecords.length} lượt)
            </h3>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo Mã SV, Tên, Phòng..."
              value={historySearchTerm}
              onChange={e => setHistorySearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
              <tr>
                <th className="px-4 py-3">Mã SV</th>
                <th className="px-4 py-3">Họ và Tên</th>
                <th className="px-4 py-3">Vị trí Cũ</th>
                <th className="px-4 py-3">Vị trí Mới</th>
                <th className="px-4 py-3">Ngày chuyển</th>
                <th className="px-4 py-3">Lý do</th>
                <th className="px-4 py-3">Người duyệt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.map(item => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-blue-700">
                    {item.studentCode}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {item.studentName}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-500">
                    {item.fromRoomCode} ({item.fromBedNumber})
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-emerald-700">
                    {item.toRoomCode} ({item.toBedNumber})
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600">
                    {item.transferDate}
                  </td>
                  <td className="px-4 py-3 text-slate-700 max-w-xs truncate">
                    {item.reason}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {item.approvedBy}
                  </td>
                </tr>
              ))}
              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400 italic">
                    Chưa có lượt chuyển phòng nào được ghi nhận
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
