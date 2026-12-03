import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  History,
  Phone,
  Mail,
  Building,
  GraduationCap,
  Calendar,
  AlertCircle,
  ShieldAlert,
  ArrowLeftRight,
  UserCheck
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { Student, ProfileChangeRequest } from '../../types';

export const StudentsModule: React.FC = () => {
  const {
    students,
    rooms,
    beds,
    residenceRecords,
    transferRecords,
    profileRequests,
    reviewProfileRequest,
    addStudent,
    updateStudent,
    setActiveTab
  } = useDorm();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState('ALL');
  const [selectedFaculty, setSelectedFaculty] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [activeTabSub, setActiveTabSub] = useState<'STUDENT_LIST' | 'PROFILE_REQUESTS'>('STUDENT_LIST');
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // New Student Form State
  const [newForm, setNewForm] = useState({
    studentCode: '',
    fullName: '',
    birthDate: '2004-05-15',
    gender: 'MALE' as 'MALE' | 'FEMALE',
    phone: '',
    email: '',
    faculty: 'Công nghệ thông tin',
    academicClass: 'K22-CNTT',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: 'Bố',
    targetRoomId: '',
    targetBedId: ''
  });

  // Extract unique faculties
  const faculties = useMemo(() => {
    return Array.from(new Set(students.map(s => s.faculty))).filter(Boolean);
  }, [students]);

  // Filter students
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      if (selectedStatus !== 'ALL' && s.status !== selectedStatus) return false;
      if (selectedFaculty !== 'ALL' && s.faculty !== selectedFaculty) return false;
      if (selectedBuilding !== 'ALL') {
        const room = rooms.find(r => r.id === s.currentRoomId);
        if (!room || room.buildingId !== selectedBuilding) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = s.studentCode.toLowerCase().includes(q);
        const matchName = s.fullName.toLowerCase().includes(q);
        const matchPhone = s.phone.includes(q);
        const matchRoom = s.currentRoomCode?.toLowerCase().includes(q);
        if (!matchCode && !matchName && !matchPhone && !matchRoom) return false;
      }
      return true;
    });
  }, [students, rooms, selectedStatus, selectedFaculty, selectedBuilding, searchQuery]);

  // Paginated students
  const paginatedStudents = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, page]);

  const totalPages = Math.ceil(filteredStudents.length / pageSize) || 1;

  // Available beds for add student
  const availableBeds = useMemo(() => {
    if (!newForm.targetRoomId) return [];
    return beds.filter(b => b.roomId === newForm.targetRoomId && b.status === 'VACANT');
  }, [beds, newForm.targetRoomId]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.studentCode.trim() || !newForm.fullName.trim() || !newForm.phone.trim()) {
      alert('Vui lòng điền đầy đủ các thông tin bắt buộc: Mã sinh viên, Họ tên, Số điện thoại!');
      return;
    }

    const targetRoom = rooms.find(r => r.id === newForm.targetRoomId);
    const targetBed = beds.find(b => b.id === newForm.targetBedId);

    const res = addStudent({
      studentCode: newForm.studentCode.trim().toUpperCase(),
      fullName: newForm.fullName.trim(),
      birthDate: newForm.birthDate,
      gender: newForm.gender,
      phone: newForm.phone.trim(),
      email: newForm.email.trim() || `${newForm.studentCode.trim().toLowerCase()}@sinhvien.edu.vn`,
      faculty: newForm.faculty,
      academicClass: newForm.academicClass,
      emergencyContact: {
        name: newForm.emergencyName || 'Phụ huynh',
        phone: newForm.emergencyPhone || newForm.phone,
        relationship: newForm.emergencyRelation || 'Gia đình'
      },
      status: 'ACTIVE',
      currentRoomId: targetRoom?.id,
      currentRoomCode: targetRoom?.roomCode,
      currentBedId: targetBed?.id,
      currentBedNumber: targetBed?.bedNumber,
      checkInDate: new Date().toISOString().split('T')[0]
    });

    if (res.success) {
      setIsAddModalOpen(false);
      setNewForm({
        studentCode: '',
        fullName: '',
        birthDate: '2004-05-15',
        gender: 'MALE',
        phone: '',
        email: '',
        faculty: 'Công nghệ thông tin',
        academicClass: 'K22-CNTT',
        emergencyName: '',
        emergencyPhone: '',
        emergencyRelation: 'Bố',
        targetRoomId: '',
        targetBedId: ''
      });
    } else {
      alert(res.message);
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    updateStudent(editingStudent);
    setIsEditModalOpen(false);
    setEditingStudent(null);
  };

  const pendingRequests = profileRequests.filter(r => r.status === 'PENDING');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Quản lý Hồ sơ Sinh viên & Lưu trú
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý thông tin định danh, lịch sử lưu trú và phê duyệt cập nhật thông tin cá nhân
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Sub tabs */}
          <div className="flex p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setActiveTabSub('STUDENT_LIST')}
              className={`px-3 py-1.5 font-semibold rounded-md transition-colors ${
                activeTabSub === 'STUDENT_LIST'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Danh sách SV ({students.length})
            </button>
            <button
              onClick={() => setActiveTabSub('PROFILE_REQUESTS')}
              className={`px-3 py-1.5 font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                activeTabSub === 'PROFILE_REQUESTS'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Yêu cầu sửa hồ sơ</span>
              {pendingRequests.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {pendingRequests.length}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tiếp nhận SV mới</span>
          </button>
        </div>
      </div>

      {activeTabSub === 'STUDENT_LIST' ? (
        <>
          {/* Search & Filter Controls */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Tìm theo Mã SV (SV2023...), Họ tên, SĐT hoặc Phòng..."
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedBuilding}
                  onChange={e => { setSelectedBuilding(e.target.value); setPage(1); }}
                  className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Tất cả Tòa nhà</option>
                  <option value="T1">Tòa Nhà 1 (Khu A)</option>
                  <option value="T2">Tòa Nhà 2 (Khu B)</option>
                </select>

                <select
                  value={selectedFaculty}
                  onChange={e => { setSelectedFaculty(e.target.value); setPage(1); }}
                  className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[160px] truncate"
                >
                  <option value="ALL">Tất cả Khoa / Ngành</option>
                  {faculties.map((f, idx) => (
                    <option key={idx} value={f}>{f}</option>
                  ))}
                </select>

                <select
                  value={selectedStatus}
                  onChange={e => { setSelectedStatus(e.target.value); setPage(1); }}
                  className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value="ACTIVE">Đang lưu trú</option>
                  <option value="GRADUATED">Đã tốt nghiệp</option>
                  <option value="TEMPORARY_LEAVE">Tạm nghỉ học</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>
                Tìm thấy <strong className="text-slate-900 font-mono">{filteredStudents.length}</strong> sinh viên
              </span>
              <span>
                Trang <strong className="font-mono text-slate-900">{page}</strong> / {totalPages}
              </span>
            </div>
          </div>

          {/* Student Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                  <tr>
                    <th className="px-4 py-3">Mã SV</th>
                    <th className="px-4 py-3">Họ và Tên</th>
                    <th className="px-4 py-3">Phòng - Giường</th>
                    <th className="px-4 py-3">Khoa / Lớp</th>
                    <th className="px-4 py-3">Điện thoại</th>
                    <th className="px-4 py-3">Ngày nhận phòng</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedStudents.map(student => (
                    <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-blue-700">
                        {student.studentCode}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        <div>
                          <span>{student.fullName}</span>
                          <span className="block text-[11px] text-slate-400 font-normal">
                            {student.gender === 'FEMALE' ? 'Nữ' : 'Nam'} · {student.birthDate}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {student.currentRoomCode ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {student.currentRoomCode} - {student.currentBedNumber}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Chưa xếp</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="block text-slate-900">{student.faculty}</span>
                        <span className="text-[11px] text-slate-400">{student.academicClass}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600">
                        {student.phone}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-500">
                        {student.checkInDate || '---'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          student.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {student.status === 'ACTIVE' ? 'Đang ở' : 'Đã trả phòng'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingStudent(student)}
                            className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title="Xem chi tiết hồ sơ & lịch sử"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingStudent({ ...student });
                              setIsEditModalOpen(true);
                            }}
                            className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition-colors"
                            title="Sửa thông tin"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination controls */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Hiển thị {Math.min(filteredStudents.length, (page - 1) * pageSize + 1)} - {Math.min(filteredStudents.length, page * pageSize)} trong {filteredStudents.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-700"
                >
                  Trước
                </button>
                <span className="px-2 font-mono">{page} / {totalPages}</span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-700"
                >
                  Sau
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Profile change requests review list */
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              Danh sách Yêu cầu cập nhật hồ sơ cá nhân từ Sinh viên
            </h3>
            <p className="text-xs text-slate-500">
              Chỉ Admin Ban Quản lý mới có quyền phê duyệt thay đổi thông tin liên lạc và người thân khẩn cấp của sinh viên.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {profileRequests.map(req => {
              const student = students.find(s => s.id === req.studentId);

              return (
                <div
                  key={req.id}
                  className={`bg-white rounded-xl border p-4 shadow-xs transition-all ${
                    req.status === 'PENDING' ? 'border-amber-300 ring-1 ring-amber-400/20' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold font-mono text-xs flex items-center justify-center">
                        SV
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {req.studentName} ({req.studentCode})
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Thời gian gửi: {req.requestedAt} · Phòng: {student?.currentRoomCode || 'KXD'}
                        </p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      req.status === 'PENDING'
                        ? 'bg-amber-100 text-amber-800'
                        : req.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {req.status === 'PENDING' ? 'Chờ BQL duyệt' : req.status === 'APPROVED' ? 'Đã duyệt' : 'Đã từ chối'}
                    </span>
                  </div>

                  <div className="py-3 text-xs space-y-2">
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <p className="font-semibold text-slate-700 mb-1">Các trường yêu cầu thay đổi:</p>
                      <ul className="space-y-1 text-slate-600">
                        {req.requestedFields.phone && (
                          <li>· Số điện thoại mới: <strong className="text-blue-700 font-mono">{req.requestedFields.phone}</strong> (Hiện tại: {student?.phone})</li>
                        )}
                        {req.requestedFields.email && (
                          <li>· Email mới: <strong className="text-blue-700">{req.requestedFields.email}</strong></li>
                        )}
                        {req.requestedFields.emergencyContactPhone && (
                          <li>· SĐT người liên hệ khẩn cấp: <strong className="text-blue-700 font-mono">{req.requestedFields.emergencyContactPhone}</strong></li>
                        )}
                      </ul>
                    </div>

                    <p className="text-slate-700">
                      <strong>Lý do sinh viên nêu:</strong> {req.reason}
                    </p>

                    {req.adminNote && (
                      <p className="text-[11px] text-slate-500 italic">
                        Ghi chú phê duyệt: {req.adminNote} (Duyệt bởi: {req.reviewedBy} lúc {req.reviewedAt})
                      </p>
                    )}
                  </div>

                  {req.status === 'PENDING' && (
                    <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                      <button
                        onClick={() => reviewProfileRequest(req.id, false, 'Thông tin chưa rõ ràng hoặc thiếu giấy tờ xác minh')}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Từ chối</span>
                      </button>
                      <button
                        onClick={() => reviewProfileRequest(req.id, true, 'Đã xác minh và chấp thuận cập nhật')}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Phê duyệt cập nhật</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Student Details & History Modal */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-mono font-bold flex items-center justify-center text-sm">
                  {viewingStudent.studentCode.slice(-3)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {viewingStudent.fullName}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {viewingStudent.studentCode} · {viewingStudent.academicClass} ({viewingStudent.faculty})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setViewingStudent(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs">
              {/* Personal Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 block">Ngày sinh:</span>
                  <span className="font-semibold text-slate-900 font-mono">{viewingStudent.birthDate}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Giới tính:</span>
                  <span className="font-semibold text-slate-900">
                    {viewingStudent.gender === 'FEMALE' ? 'Nữ' : 'Nam'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Trạng thái:</span>
                  <span className="font-semibold text-emerald-700">Đang lưu trú</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Số điện thoại:</span>
                  <span className="font-semibold text-slate-900 font-mono">{viewingStudent.phone}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Email SV:</span>
                  <span className="font-semibold text-slate-900 truncate block">{viewingStudent.email}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Vị trí ở hiện tại:</span>
                  <span className="font-bold text-blue-700 font-mono">
                    {viewingStudent.currentRoomCode || 'Chưa xếp'} - {viewingStudent.currentBedNumber || '---'}
                  </span>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg">
                <p className="font-semibold text-amber-900 mb-1">Người liên hệ khẩn cấp (Phụ huynh):</p>
                <div className="flex flex-wrap gap-4 text-amber-800">
                  <span>Họ tên: <strong>{viewingStudent.emergencyContact.name}</strong></span>
                  <span>Quan hệ: <strong>{viewingStudent.emergencyContact.relationship}</strong></span>
                  <span>SĐT: <strong className="font-mono">{viewingStudent.emergencyContact.phone}</strong></span>
                </div>
              </div>

              {/* Residence History */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <History className="w-4 h-4 text-blue-600" />
                  <span>Lịch sử Lưu trú & Phòng ở</span>
                </h4>
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                  {residenceRecords.filter(r => r.studentId === viewingStudent.id).map(rec => (
                    <div key={rec.id} className="p-3 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">
                          Phòng {rec.roomCode} — Giường {rec.bedNumber}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {rec.note || 'Lưu trú định kỳ'}
                        </p>
                      </div>
                      <div className="text-right font-mono text-[11px]">
                        <span className="text-slate-600">Từ: {rec.startDate} {rec.endDate ? `đến ${rec.endDate}` : ''}</span>
                        <span className={`block font-semibold ${rec.status === 'ACTIVE' ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {rec.status === 'ACTIVE' ? 'Đang hiệu lực' : 'Đã kết thúc'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transfer History */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <ArrowLeftRight className="w-4 h-4 text-slate-600" />
                  <span>Lịch sử Chuyển phòng</span>
                </h4>
                {transferRecords.filter(t => t.studentId === viewingStudent.id).length > 0 ? (
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                    {transferRecords.filter(t => t.studentId === viewingStudent.id).map(tr => (
                      <div key={tr.id} className="p-3">
                        <div className="flex justify-between font-semibold text-slate-900">
                          <span>Từ {tr.fromRoomCode} ({tr.fromBedNumber}) ➔ Đến {tr.toRoomCode} ({tr.toBedNumber})</span>
                          <span className="font-mono text-slate-500">{tr.transferDate}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1">
                          Lý do: {tr.reason} · Duyệt bởi: {tr.approvedBy}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 italic">Sinh viên chưa từng thực hiện chuyển phòng.</p>
                )}
              </div>
            </div>

            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <button
                onClick={() => {
                  setActiveTab('room_transfer');
                  setViewingStudent(null);
                }}
                className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Thực hiện chuyển phòng cho sinh viên này</span>
              </button>

              <button
                onClick={() => setViewingStudent(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">
                Tiếp nhận Hồ sơ Sinh viên mới
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mã sinh viên *</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: SV2026101"
                    value={newForm.studentCode}
                    onChange={e => setNewForm({ ...newForm, studentCode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Họ và Tên *</label>
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={newForm.fullName}
                    onChange={e => setNewForm({ ...newForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngày sinh</label>
                  <input
                    type="date"
                    value={newForm.birthDate}
                    onChange={e => setNewForm({ ...newForm, birthDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Giới tính</label>
                  <select
                    value={newForm.gender}
                    onChange={e => setNewForm({ ...newForm, gender: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="MALE">Nam</option>
                    <option value="FEMALE">Nữ</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số điện thoại *</label>
                  <input
                    type="tel"
                    required
                    placeholder="0912345678"
                    value={newForm.phone}
                    onChange={e => setNewForm({ ...newForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Khoa / Chuyên ngành</label>
                  <select
                    value={newForm.faculty}
                    onChange={e => setNewForm({ ...newForm, faculty: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {faculties.map((f, i) => <option key={i} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Lớp sinh hoạt</label>
                  <input
                    type="text"
                    value={newForm.academicClass}
                    onChange={e => setNewForm({ ...newForm, academicClass: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <p className="font-semibold text-slate-800">Thông tin liên hệ khẩn cấp (Phụ huynh)</p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Tên phụ huynh"
                    value={newForm.emergencyName}
                    onChange={e => setNewForm({ ...newForm, emergencyName: e.target.value })}
                    className="px-2 py-1.5 border border-slate-300 rounded bg-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Quan hệ (Bố/Mẹ)"
                    value={newForm.emergencyRelation}
                    onChange={e => setNewForm({ ...newForm, emergencyRelation: e.target.value })}
                    className="px-2 py-1.5 border border-slate-300 rounded bg-white text-xs"
                  />
                  <input
                    type="tel"
                    placeholder="SĐT Phụ huynh"
                    value={newForm.emergencyPhone}
                    onChange={e => setNewForm({ ...newForm, emergencyPhone: e.target.value })}
                    className="px-2 py-1.5 border border-slate-300 rounded bg-white text-xs font-mono"
                  />
                </div>
              </div>

              {/* Room & Bed Allocation */}
              <div className="p-3 bg-blue-50/50 border border-blue-200 rounded-lg space-y-2">
                <p className="font-semibold text-blue-900">Bố trí phòng & Giường (Tùy chọn)</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-0.5">Chọn phòng có giường trống:</label>
                    <select
                      value={newForm.targetRoomId}
                      onChange={e => setNewForm({ ...newForm, targetRoomId: e.target.value, targetBedId: '' })}
                      className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white text-xs"
                    >
                      <option value="">-- Chưa xếp phòng --</option>
                      {rooms
                        .filter(r => r.type === 'STUDENT' && r.status === 'ACTIVE' && (r.gender === 'ALL' || r.gender === newForm.gender))
                        .map(r => {
                          const vCount = beds.filter(b => b.roomId === r.id && b.status === 'VACANT').length;
                          return (
                            <option key={r.id} value={r.id}>
                              {r.roomCode} ({r.name}) - Còn {vCount} giường trống
                            </option>
                          );
                        })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-600 mb-0.5">Chọn giường:</label>
                    <select
                      disabled={!newForm.targetRoomId}
                      value={newForm.targetBedId}
                      onChange={e => setNewForm({ ...newForm, targetBedId: e.target.value })}
                      className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white text-xs disabled:opacity-50 font-mono"
                    >
                      <option value="">-- Chọn giường --</option>
                      {availableBeds.map(b => (
                        <option key={b.id} value={b.id}>
                          Giường {b.bedNumber} (Trống)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                >
                  Lưu hồ sơ sinh viên
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {isEditModalOpen && editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Cập nhật Hồ sơ: {editingStudent.fullName}
            </h3>

            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Số điện thoại</label>
                <input
                  type="tel"
                  value={editingStudent.phone}
                  onChange={e => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editingStudent.email}
                  onChange={e => setEditingStudent({ ...editingStudent, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Khoa / Chuyên ngành</label>
                <input
                  type="text"
                  value={editingStudent.faculty}
                  onChange={e => setEditingStudent({ ...editingStudent, faculty: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Lớp</label>
                <input
                  type="text"
                  value={editingStudent.academicClass}
                  onChange={e => setEditingStudent({ ...editingStudent, academicClass: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Trạng thái hồ sơ</label>
                <select
                  value={editingStudent.status}
                  onChange={e => setEditingStudent({ ...editingStudent, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="ACTIVE">Đang lưu trú</option>
                  <option value="GRADUATED">Đã tốt nghiệp / Trả phòng</option>
                  <option value="TEMPORARY_LEAVE">Tạm nghỉ học</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                >
                  Cập nhật
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
