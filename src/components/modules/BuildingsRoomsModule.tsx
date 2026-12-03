import React, { useState, useMemo } from 'react';
import {
  Building2,
  Search,
  Filter,
  QrCode,
  Users,
  Bed,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronRight,
  Shield,
  Layers,
  Wrench,
  Check,
  User,
  History,
  DoorOpen,
  ArrowRight
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { Room, Bed as BedType } from '../../types';
import { QrCodeModal } from '../common/QrCodeModal';

export const BuildingsRoomsModule: React.FC = () => {
  const {
    buildings,
    rooms,
    beds,
    students,
    residenceRecords,
    updateRoomStatus,
    selectedRoomId,
    setSelectedRoomId,
    setActiveTab
  } = useDorm();

  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('ALL');
  const [selectedFloor, setSelectedFloor] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // QR Modal
  const [qrModalData, setQrModalData] = useState<{
    isOpen: boolean;
    title: string;
    subtitle: string;
    code: string;
    metadata: { label: string; value: string }[];
  }>({
    isOpen: false,
    title: '',
    subtitle: '',
    code: '',
    metadata: []
  });

  // Filter rooms
  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      if (selectedBuildingId !== 'ALL' && room.buildingId !== selectedBuildingId) return false;
      if (selectedFloor !== 'ALL' && room.floorNumber.toString() !== selectedFloor) return false;
      if (selectedStatus !== 'ALL' && room.status !== selectedStatus) return false;
      if (selectedType !== 'ALL' && room.type !== selectedType) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchCode = room.roomCode.toLowerCase().includes(query);
        const matchName = room.name.toLowerCase().includes(query);
        if (!matchCode && !matchName) return false;
      }
      return true;
    });
  }, [rooms, selectedBuildingId, selectedFloor, selectedStatus, selectedType, searchQuery]);

  // Selected room details
  const activeRoom = useMemo(() => {
    if (!selectedRoomId) return null;
    return rooms.find(r => r.id === selectedRoomId) || null;
  }, [rooms, selectedRoomId]);

  const activeRoomBeds = useMemo(() => {
    if (!activeRoom) return [];
    return beds.filter(b => b.roomId === activeRoom.id);
  }, [beds, activeRoom]);

  const activeRoomStudents = useMemo(() => {
    if (!activeRoom) return [];
    return students.filter(s => s.currentRoomId === activeRoom.id && s.status === 'ACTIVE');
  }, [students, activeRoom]);

  const activeRoomHistory = useMemo(() => {
    if (!activeRoom) return [];
    return residenceRecords.filter(r => r.roomId === activeRoom.id);
  }, [residenceRecords, activeRoom]);

  const handleOpenQr = (room: Room) => {
    setQrModalData({
      isOpen: true,
      title: `Mã QR Phòng ${room.roomCode}`,
      subtitle: room.name,
      code: room.qrCode,
      metadata: [
        { label: 'Tòa nhà', value: room.buildingId === 'T1' ? 'Tòa Nhà 1 (Khu A)' : 'Tòa Nhà 2 (Khu B)' },
        { label: 'Tầng', value: `Tầng ${room.floorNumber}` },
        { label: 'Loại phòng', value: room.type === 'MANAGEMENT' ? 'Phòng Ban Quản lý' : `Phòng sinh viên (${room.totalApprovedBeds} chỗ)` },
        { label: 'Trạng thái', value: room.status === 'ACTIVE' ? 'Đang hoạt động' : 'Đang bảo trì' }
      ]
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Buildings Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Quản lý Tòa nhà, Tầng, Phòng & Giường
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi chi tiết sơ đồ 2 tòa nhà, phân định rõ 41 phòng sinh viên và 1 phòng Ban Quản lý riêng
          </p>
        </div>

        {/* Building selection tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
          <button
            onClick={() => { setSelectedBuildingId('ALL'); setSelectedFloor('ALL'); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              selectedBuildingId === 'ALL'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tất cả tòa ({rooms.length})
          </button>
          {buildings.map(b => {
            const count = rooms.filter(r => r.buildingId === b.id).length;
            const studentCount = rooms.filter(r => r.buildingId === b.id && r.type === 'STUDENT').length;
            return (
              <button
                key={b.id}
                onClick={() => { setSelectedBuildingId(b.id); setSelectedFloor('ALL'); }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  selectedBuildingId === b.id
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {b.name.split(' (')[0]} ({studentCount} phòng SV{b.id === 'T2' ? ' + 1 QL' : ''})
              </button>
            );
          })}
        </div>
      </div>

      {/* Building overview banner cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {buildings.map(b => {
          const bRooms = rooms.filter(r => r.buildingId === b.id);
          const studentRooms = bRooms.filter(r => r.type === 'STUDENT');
          const mgmtRooms = bRooms.filter(r => r.type === 'MANAGEMENT');
          const totalBeds = studentRooms.filter(r => r.status === 'ACTIVE').reduce((s, r) => s + r.totalApprovedBeds, 0);
          const occupied = bRooms.reduce((s, r) => {
            const rBeds = beds.filter(bed => bed.roomId === r.id && bed.status === 'OCCUPIED');
            return s + rBeds.length;
          }, 0);

          return (
            <div
              key={b.id}
              className={`p-4 rounded-xl border transition-all ${
                selectedBuildingId === b.id
                  ? 'border-blue-500 bg-blue-50/20 shadow-xs'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                    {b.code.replace('TOA-', '')}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{b.name}</h3>
                    <p className="text-[11px] text-slate-500">{b.address}</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {b.totalFloors} Tầng
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-3 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <div>
                  <span className="text-slate-500 block text-[11px]">Phòng SV:</span>
                  <span className="font-bold text-slate-900 font-mono">{studentRooms.length} phòng</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Phòng Quản lý:</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {mgmtRooms.length > 0 ? `${mgmtRooms.length} phòng (B-QL)` : '0'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Sức chứa / Ở:</span>
                  <span className="font-bold text-blue-700 font-mono">
                    {occupied}/{totalBeds} ({totalBeds > 0 ? ((occupied / totalBeds) * 100).toFixed(0) : 0}%)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo mã phòng (A101, B202, B-QL...) hoặc tên phòng..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Floor filter */}
            <select
              value={selectedFloor}
              onChange={e => setSelectedFloor(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Tất cả tầng</option>
              <option value="1">Tầng 1</option>
              <option value="2">Tầng 2</option>
              <option value="3">Tầng 3</option>
            </select>

            {/* Type filter */}
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Tất cả loại phòng</option>
              <option value="STUDENT">Phòng sinh viên (41)</option>
              <option value="MANAGEMENT">Phòng Ban Quản lý (1)</option>
            </select>

            {/* Status filter */}
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="MAINTENANCE">Đang bảo trì</option>
            </select>
          </div>
        </div>

        {/* Active Filter Indicators */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>
            Hiển thị <strong className="text-slate-900">{filteredRooms.length}</strong> phòng phù hợp
          </span>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              Đang ở
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block"></span>
              Giường trống
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              Bảo trì
            </span>
          </div>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredRooms.map(room => {
          const roomBeds = beds.filter(b => b.roomId === room.id);
          const occupiedCount = roomBeds.filter(b => b.status === 'OCCUPIED').length;
          const vacantCount = roomBeds.filter(b => b.status === 'VACANT').length;
          const isSelected = selectedRoomId === room.id;

          const isManagement = room.type === 'MANAGEMENT';
          const isMaintenance = room.status === 'MAINTENANCE';

          return (
            <div
              key={room.id}
              onClick={() => setSelectedRoomId(room.id)}
              className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-md ${
                isSelected
                  ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-md'
                  : isManagement
                  ? 'border-emerald-300 bg-emerald-50/10'
                  : isMaintenance
                  ? 'border-amber-300 bg-amber-50/10'
                  : 'border-slate-200'
              }`}
            >
              {/* Room Card Header */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-base font-bold text-slate-900">
                      {room.roomCode}
                    </span>
                    {isManagement && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-800">
                        BAN QUẢN LÝ
                      </span>
                    )}
                    {isMaintenance && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-800">
                        BẢO TRÌ
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate max-w-[170px]">
                    {room.name} · Tầng {room.floorNumber}
                  </p>
                </div>

                <button
                  onClick={e => {
                    e.stopPropagation();
                    handleOpenQr(room);
                  }}
                  className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                  title="Xem mã QR phòng"
                >
                  <QrCode className="w-4 h-4" />
                </button>
              </div>

              {/* Room Bed Occupancy visual dots */}
              {!isManagement ? (
                <div className="space-y-2 mt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">
                      Chỗ ở: <strong className="text-slate-900 font-mono">{occupiedCount}/{room.totalApprovedBeds}</strong>
                    </span>
                    <span className={`text-[11px] font-semibold ${
                      vacantCount > 0 ? 'text-emerald-600' : 'text-slate-500'
                    }`}>
                      {vacantCount > 0 ? `Còn ${vacantCount} giường` : 'Đã kín chỗ'}
                    </span>
                  </div>

                  {/* Visual bed slot mini grid */}
                  <div className="grid grid-cols-4 sm:grid-cols-4 gap-1 pt-1">
                    {roomBeds.map(bed => (
                      <div
                        key={bed.id}
                        className={`h-6 rounded text-[10px] font-mono font-medium flex items-center justify-center border ${
                          bed.status === 'OCCUPIED'
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                            : bed.status === 'MAINTENANCE'
                            ? 'bg-amber-100 border-amber-300 text-amber-800'
                            : 'bg-slate-100 border-slate-200 text-slate-600'
                        }`}
                        title={`Giường ${bed.bedNumber}: ${
                          bed.status === 'OCCUPIED' ? bed.currentStudentName : bed.status === 'MAINTENANCE' ? 'Bảo trì' : 'Còn trống'
                        }`}
                      >
                        {bed.bedNumber}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-3 p-2 bg-emerald-50 rounded-lg border border-emerald-200 text-xs text-emerald-800">
                  <p className="font-semibold flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-emerald-600" />
                    Phòng trực Ban Quản lý
                  </p>
                  <p className="text-[11px] text-emerald-700 mt-0.5">
                    Không tính vào chỉ tiêu sức chứa sinh viên lưu trú.
                  </p>
                </div>
              )}

              {/* Notes */}
              {room.notes && (
                <p className="text-[11px] text-slate-400 mt-2 truncate">
                  {room.notes}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Detailed Room & Bed Visualizer Modal */}
      {activeRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold font-mono text-base">
                  {activeRoom.roomCode}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {activeRoom.name}
                    </h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      activeRoom.type === 'MANAGEMENT'
                        ? 'bg-emerald-100 text-emerald-800'
                        : activeRoom.status === 'MAINTENANCE'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {activeRoom.type === 'MANAGEMENT'
                        ? 'PHÒNG QUẢN LÝ'
                        : activeRoom.status === 'MAINTENANCE'
                        ? 'ĐANG BẢO TRÌ'
                        : 'PHÒNG SINH VIÊN'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {activeRoom.buildingId === 'T1' ? 'Tòa Nhà 1 (Khu A)' : 'Tòa Nhà 2 (Khu B)'} · Tầng {activeRoom.floorNumber} · Dành cho: {activeRoom.gender === 'FEMALE' ? 'Nữ' : activeRoom.gender === 'MALE' ? 'Nam' : 'Tất cả'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenQr(activeRoom)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>In mã QR</span>
                </button>
                <button
                  onClick={() => setSelectedRoomId(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Room Stats Quick View */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <span className="text-slate-500 block">Sức chứa được duyệt:</span>
                  <span className="font-bold text-slate-900 font-mono text-sm">
                    {activeRoom.totalApprovedBeds} chỗ
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <span className="text-slate-500 block">Số SV hiện ở:</span>
                  <span className="font-bold text-blue-700 font-mono text-sm">
                    {activeRoomStudents.length} sinh viên
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <span className="text-slate-500 block">Giường còn trống:</span>
                  <span className="font-bold text-emerald-600 font-mono text-sm">
                    {activeRoomBeds.filter(b => b.status === 'VACANT').length} giường
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <span className="text-slate-500 block">Trạng thái phòng:</span>
                  <select
                    value={activeRoom.status}
                    onChange={e => updateRoomStatus(activeRoom.id, e.target.value as any)}
                    className="font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer mt-0.5 text-xs"
                  >
                    <option value="ACTIVE">Đang hoạt động</option>
                    <option value="MAINTENANCE">Đang bảo trì</option>
                    <option value="DISABLED">Tạm ngưng</option>
                  </select>
                </div>
              </div>

              {/* Interactive Bed Matrix / Sơ đồ giường */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Bed className="w-4 h-4 text-blue-600" />
                    <span>Sơ đồ và Trạng thái phân bổ Giường</span>
                  </h4>
                  <span className="text-xs text-slate-500">
                    Quy tắc: 1 sinh viên / 1 giường hợp lệ
                  </span>
                </div>

                {activeRoom.type !== 'MANAGEMENT' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeRoomBeds.map(bed => {
                      const occupant = students.find(s => s.id === bed.currentStudentId);

                      return (
                        <div
                          key={bed.id}
                          className={`p-3 rounded-lg border flex items-start justify-between gap-3 ${
                            bed.status === 'OCCUPIED'
                              ? 'bg-emerald-50/50 border-emerald-200'
                              : bed.status === 'MAINTENANCE'
                              ? 'bg-amber-50/50 border-amber-200'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <div className={`w-8 h-8 rounded font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                              bed.status === 'OCCUPIED'
                                ? 'bg-emerald-600 text-white'
                                : bed.status === 'MAINTENANCE'
                                ? 'bg-amber-600 text-white'
                                : 'bg-slate-200 text-slate-700'
                            }`}>
                              {bed.bedNumber}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-xs text-slate-900">
                                  {bed.status === 'OCCUPIED'
                                    ? occupant?.fullName || bed.currentStudentName
                                    : bed.status === 'MAINTENANCE'
                                    ? 'Đang bảo dưỡng'
                                    : 'Giường trống'}
                                </span>
                              </div>
                              {bed.status === 'OCCUPIED' && occupant && (
                                <p className="text-[11px] text-slate-600 font-mono mt-0.5">
                                  {occupant.studentCode} · Lớp: {occupant.academicClass} · SĐT: {occupant.phone}
                                </p>
                              )}
                              {bed.status === 'VACANT' && (
                                <p className="text-[11px] text-emerald-700 mt-0.5">
                                  Sẵn sàng tiếp nhận sinh viên mới
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              bed.status === 'OCCUPIED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : bed.status === 'MAINTENANCE'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}>
                              {bed.status === 'OCCUPIED' ? 'Đang ở' : bed.status === 'MAINTENANCE' ? 'Bảo trì' : 'Trống'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                    Phòng Ban Quản lý không có giường sinh viên. Được bố trí bàn làm việc, tủ hồ sơ và thiết bị giám sát.
                  </div>
                )}
              </div>

              {/* Active Students in this room */}
              {activeRoomStudents.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-slate-600" />
                    <span>Danh sách sinh viên đang lưu trú ({activeRoomStudents.length})</span>
                  </h4>
                  <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                        <tr>
                          <th className="px-3 py-2">Giường</th>
                          <th className="px-3 py-2">Mã SV</th>
                          <th className="px-3 py-2">Họ & Tên</th>
                          <th className="px-3 py-2">Khoa / Ngành</th>
                          <th className="px-3 py-2">Số điện thoại</th>
                          <th className="px-3 py-2">Ngày nhận phòng</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {activeRoomStudents.map(student => (
                          <tr key={student.id} className="hover:bg-slate-50/60">
                            <td className="px-3 py-2 font-bold text-blue-700">
                              {student.currentBedNumber}
                            </td>
                            <td className="px-3 py-2 text-slate-800">{student.studentCode}</td>
                            <td className="px-3 py-2 font-sans font-medium text-slate-900">
                              {student.fullName}
                            </td>
                            <td className="px-3 py-2 font-sans text-slate-600">{student.faculty}</td>
                            <td className="px-3 py-2 text-slate-600">{student.phone}</td>
                            <td className="px-3 py-2 text-slate-500">{student.checkInDate}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Residence History of this room */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <History className="w-4 h-4 text-slate-600" />
                  <span>Lịch sử sử dụng phòng gần nhất</span>
                </h4>
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
                  {activeRoomHistory.slice(0, 5).map(record => (
                    <div key={record.id} className="p-3 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {record.studentName} ({record.studentCode}) — Giường {record.bedNumber}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {record.note || 'Lưu trú định kỳ'}
                        </p>
                      </div>
                      <div className="text-right font-mono text-[11px]">
                        <span className="text-slate-600">Bắt đầu: {record.startDate}</span>
                        <span className={`block font-semibold ${record.status === 'ACTIVE' ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {record.status === 'ACTIVE' ? 'Đang hiệu lực' : `Đã kết thúc (${record.endDate || ''})`}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <button
                onClick={() => {
                  setActiveTab('room_transfer');
                  setSelectedRoomId(null);
                }}
                className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
              >
                <span>Chuyển sinh viên sang phòng này</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setSelectedRoomId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Đóng cửa sổ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      <QrCodeModal
        isOpen={qrModalData.isOpen}
        onClose={() => setQrModalData(prev => ({ ...prev, isOpen: false }))}
        title={qrModalData.title}
        subtitle={qrModalData.subtitle}
        code={qrModalData.code}
        metadata={qrModalData.metadata}
      />
    </div>
  );
};
