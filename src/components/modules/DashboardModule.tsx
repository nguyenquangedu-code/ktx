import React from 'react';
import {
  Building2,
  Users,
  Bed,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  ClipboardList,
  Megaphone,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Clock,
  ArrowLeftRight,
  Package,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';

export const DashboardModule: React.FC = () => {
  const {
    metrics,
    buildings,
    rooms,
    maintenanceTickets,
    announcements,
    assets,
    profileRequests,
    inventorySessions,
    setActiveTab,
    setSelectedRoomId
  } = useDorm();

  // Status breakdown of repair tickets
  const newTickets = maintenanceTickets.filter(t => t.status === 'NEW');
  const inProgressTickets = maintenanceTickets.filter(t => t.status === 'IN_PROGRESS' || t.status === 'ASSIGNED');
  const awaitingAcceptanceTickets = maintenanceTickets.filter(t => t.status === 'AWAITING_ACCEPTANCE');
  const completedTickets = maintenanceTickets.filter(t => t.status === 'COMPLETED');

  // Breakdown of assets by category
  const assetCategoryStats = assets.map(a => ({
    name: a.name,
    categoryName: a.categoryName,
    unit: a.unit,
    total: a.totalQuantity,
    good: a.goodQuantity,
    damaged: a.damagedQuantity
  }));

  // Building 1 vs Building 2 stats
  const building1Rooms = rooms.filter(r => r.buildingId === 'T1' && r.type === 'STUDENT');
  const building2Rooms = rooms.filter(r => r.buildingId === 'T2' && r.type === 'STUDENT');
  const managementRooms = rooms.filter(r => r.type === 'MANAGEMENT');

  const b1Capacity = building1Rooms.filter(r => r.status === 'ACTIVE').reduce((s, r) => s + r.totalApprovedBeds, 0);
  const b2Capacity = building2Rooms.filter(r => r.status === 'ACTIVE').reduce((s, r) => s + r.totalApprovedBeds, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-xl p-5 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/30 text-blue-100 border border-blue-400/30">
              Vận hành Ký túc xá
            </span>
            <span className="text-xs text-blue-200">
              Cập nhật trực tiếp theo thời gian thực
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Bảng điều khiển Tổng quan Vận hành KTX
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl">
            Quản trị 2 tòa nhà, 41 phòng sinh viên tiêu chuẩn và 1 phòng Ban Quản lý chuyên trách.
            Toàn bộ công thức tính sức chứa và tỷ lệ lấp đầy được tự động hóa từ hồ sơ lưu trú thực tế.
          </p>
        </div>

        <div className="flex sm:flex-col gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('room_transfer')}
            className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-blue-900 bg-white hover:bg-blue-50 rounded-lg shadow-sm transition-colors whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4 text-blue-600" />
            <span>Chuyển phòng SV</span>
          </button>
          <button
            onClick={() => setActiveTab('maintenance')}
            className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600/60 hover:bg-blue-600 rounded-lg border border-white/20 transition-colors whitespace-nowrap"
          >
            <Wrench className="w-4 h-4" />
            <span>Phiếu sửa chữa</span>
          </button>
        </div>
      </div>

      {/* Main KPI Stat Cards (60-30-10 palette, tabular-nums) */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
        {/* Buildings */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Số tòa nhà</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {metrics.totalBuildings}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Tòa 1 & Tòa 2
          </p>
        </div>

        {/* Student Rooms */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Phòng SV</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {metrics.totalStudentRooms}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            +1 phòng Ban QL
          </p>
        </div>

        {/* Official Capacity */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Sức chứa duyệt</span>
            <Bed className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700 font-mono tabular-nums">
            {metrics.officialCapacity > 0 ? metrics.officialCapacity : 'Chưa có dữ liệu'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Giường phòng hoạt động
          </p>
        </div>

        {/* Current Occupants */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Sinh viên ở</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-700 font-mono tabular-nums">
            {metrics.activeOccupants}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Hồ sơ đang hiệu lực
          </p>
        </div>

        {/* Occupancy Rate */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Tỷ lệ lấp đầy</span>
            <TrendingUp className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {metrics.officialCapacity > 0 ? `${metrics.occupancyRate.toFixed(1)}%` : 'Chưa có dữ liệu'}
          </p>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full"
              style={{ width: `${Math.min(100, metrics.occupancyRate)}%` }}
            />
          </div>
        </div>

        {/* Vacant Beds */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Giường trống</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-600 font-mono tabular-nums">
            {metrics.vacantBeds}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Sẵn sàng tiếp nhận
          </p>
        </div>

        {/* Maintenance Rooms */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Phòng bảo trì</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-amber-600 font-mono tabular-nums">
            {metrics.maintenanceRoomsCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Phòng B308 đang sửa
          </p>
        </div>
      </div>

      {/* 2-Column Split: Pending Tasks & Maintenance breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 spans): Operational Action Items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Priority Task Center */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Danh sách công việc Ban Quản lý cần xử lý
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                {newTickets.length + awaitingAcceptanceTickets.length + profileRequests.filter(r => r.status === 'PENDING').length + inventorySessions.filter(s => s.status === 'IN_PROGRESS').length} việc đang chờ
              </span>
            </div>

            <div className="space-y-3">
              {/* Profile change request */}
              {profileRequests.filter(r => r.status === 'PENDING').map(req => (
                <div
                  key={req.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-amber-50/70 border border-amber-200 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900">
                      HỒ SƠ
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">
                        Yêu cầu cập nhật thông tin: {req.studentName} ({req.studentCode})
                      </p>
                      <p className="text-slate-600 text-[11px] mt-0.5">
                        {req.reason}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('students')}
                    className="flex items-center gap-1 px-3 py-1 text-xs font-semibold text-amber-900 bg-amber-200 hover:bg-amber-300 rounded-md transition-colors"
                  >
                    <span>Duyệt</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {/* Maintenance tickets pending */}
              {newTickets.map(ticket => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-rose-50/70 border border-rose-200 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-200 text-rose-900">
                      BÁO HỎNG
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">
                        {ticket.ticketCode} - Phòng {ticket.roomCode} ({ticket.assetName})
                      </p>
                      <p className="text-slate-600 text-[11px] mt-0.5">
                        {ticket.issueType}: {ticket.description}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('maintenance')}
                    className="flex items-center gap-1 px-3 py-1 text-xs font-semibold text-rose-900 bg-rose-200 hover:bg-rose-300 rounded-md transition-colors"
                  >
                    <span>Phân công</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {/* Awaiting Acceptance */}
              {awaitingAcceptanceTickets.map(ticket => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-blue-50/70 border border-blue-200 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-200 text-blue-900">
                      NGHIỆM THU
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">
                        {ticket.ticketCode} - Phòng {ticket.roomCode} đã sửa xong
                      </p>
                      <p className="text-slate-600 text-[11px] mt-0.5">
                        Thợ: {ticket.assignedTechnician || 'Kỹ thuật viên'} đã hoàn thành sửa chữa, cần Admin nghiệm thu
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('maintenance')}
                    className="flex items-center gap-1 px-3 py-1 text-xs font-semibold text-blue-900 bg-blue-200 hover:bg-blue-300 rounded-md transition-colors"
                  >
                    <span>Nghiệm thu</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {/* In progress inventory */}
              {inventorySessions.filter(s => s.status === 'IN_PROGRESS').map(session => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800">
                      KIỂM KÊ
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">
                        {session.title}
                      </p>
                      <p className="text-slate-600 text-[11px] mt-0.5">
                        Phạm vi: {session.scopeName} · Người thực hiện: {session.conductedBy}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('inventory_handover')}
                    className="flex items-center gap-1 px-3 py-1 text-xs font-semibold text-slate-800 bg-slate-200 hover:bg-slate-300 rounded-md transition-colors"
                  >
                    <span>Xem đợt</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Building Distribution & Comparison */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">
              Cơ cấu sức chứa & Phân bổ phòng theo tòa
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Building 1 */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-slate-900 text-sm">
                    Tòa Nhà 1 (Khu A)
                  </h4>
                  <span className="text-xs font-mono font-medium text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                    TOA-1
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  Tổng 18 phòng sinh viên (Tầng 1: 6 phòng 6 giường; Tầng 2-3: 12 phòng 8 giường)
                </p>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Số phòng SV hoạt động:</span>
                    <span className="font-bold text-slate-900 font-mono">18 / 18</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Sức chứa được duyệt:</span>
                    <span className="font-bold text-slate-900 font-mono">{b1Capacity} giường</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Phòng Ban Quản lý:</span>
                    <span className="font-medium text-slate-500">Không có (Tại Tòa 2)</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('buildings_rooms')}
                  className="w-full mt-4 py-1.5 text-xs font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  <span>Xem sơ đồ Tòa 1</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Building 2 */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-slate-900 text-sm">
                    Tòa Nhà 2 (Khu B)
                  </h4>
                  <span className="text-xs font-mono font-medium text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">
                    TOA-2
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  23 phòng sinh viên + 1 phòng Quản lý riêng (Không tính vào sức chứa)
                </p>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Số phòng SV hoạt động:</span>
                    <span className="font-bold text-slate-900 font-mono">22 / 23 (1 bảo trì)</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Sức chứa được duyệt:</span>
                    <span className="font-bold text-slate-900 font-mono">{b2Capacity} giường</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Phòng Ban Quản lý:</span>
                    <span className="font-bold text-emerald-700">1 phòng (Mã B-QL)</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('buildings_rooms')}
                  className="w-full mt-4 py-1.5 text-xs font-semibold text-indigo-700 bg-white border border-indigo-200 hover:bg-indigo-50 rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  <span>Xem sơ đồ Tòa 2</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (1 span): Maintenance status & Asset summary */}
        <div className="space-y-6">
          {/* Repair ticket breakdown */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Tình trạng Báo hỏng thiết bị
              </h3>
              <Wrench className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-rose-50 text-xs">
                <span className="font-medium text-rose-900">1. Mới tiếp nhận</span>
                <span className="font-bold font-mono text-rose-700 tabular-nums">
                  {newTickets.length}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50 text-xs">
                <span className="font-medium text-amber-900">2. Đã phân công / Đang sửa</span>
                <span className="font-bold font-mono text-amber-700 tabular-nums">
                  {inProgressTickets.length}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-blue-50 text-xs">
                <span className="font-medium text-blue-900">3. Chờ nghiệm thu</span>
                <span className="font-bold font-mono text-blue-700 tabular-nums">
                  {awaitingAcceptanceTickets.length}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 text-xs">
                <span className="font-medium text-emerald-900">4. Đã hoàn tất</span>
                <span className="font-bold font-mono text-emerald-700 tabular-nums">
                  {completedTickets.length}
                </span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('maintenance')}
              className="w-full mt-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Xem chi tiết sổ bảo trì</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Key Assets in use */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Tài sản trang bị phòng
              </h3>
              <Package className="w-4 h-4 text-slate-400" />
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {assetCategoryStats.map((item, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between">
                  <div className="truncate pr-2">
                    <p className="font-medium text-slate-900 truncate">{item.name}</p>
                    <p className="text-[11px] text-slate-500">{item.categoryName}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono font-semibold text-slate-800 tabular-nums">
                      {item.total} {item.unit}
                    </span>
                    {item.damaged > 0 && (
                      <p className="text-[10px] text-rose-600 font-medium">
                        {item.damaged} hỏng
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveTab('assets')}
              className="w-full mt-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Quản lý danh mục tài sản</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Latest Announcements */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Thông báo mới nhất
              </h3>
              <Megaphone className="w-4 h-4 text-blue-600" />
            </div>

            <div className="space-y-3">
              {announcements.slice(0, 2).map(ann => (
                <div key={ann.id} className="text-xs">
                  <p className="font-semibold text-slate-900 line-clamp-1 hover:text-blue-600 cursor-pointer"
                     onClick={() => setActiveTab('announcements')}>
                    {ann.title}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                    {ann.content}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                    <span>{ann.publishDate}</span>
                    <span>·</span>
                    <span>{ann.categoryLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
