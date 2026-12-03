import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Download,
  Calendar,
  Building,
  Users,
  Bed,
  Wrench,
  Package,
  History,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';

export const ReportsModule: React.FC = () => {
  const {
    metrics,
    buildings,
    rooms,
    beds,
    students,
    residenceRecords,
    transferRecords,
    assets,
    maintenanceTickets,
    auditLogs
  } = useDorm();

  const [activeReportTab, setActiveReportTab] = useState<
    'VACANT_BEDS' | 'ROOM_STUDENTS' | 'MAINTENANCE_STATS' | 'AUDIT_LOGS'
  >('VACANT_BEDS');

  const [selectedBuilding, setSelectedBuilding] = useState<string>('ALL');
  const [searchLogTerm, setSearchLogTerm] = useState('');

  // Vacant beds list
  const vacantBedsList = useMemo(() => {
    return beds
      .filter(b => b.status === 'VACANT')
      .map(b => {
        const room = rooms.find(r => r.id === b.roomId);
        return {
          bedNumber: b.bedNumber,
          roomId: b.roomId,
          roomCode: room?.roomCode || '',
          roomName: room?.name || '',
          buildingId: room?.buildingId || '',
          floor: room?.floorNumber || 1,
          gender: room?.gender || 'ALL',
          status: room?.status || 'ACTIVE'
        };
      })
      .filter(item => {
        if (selectedBuilding !== 'ALL' && item.buildingId !== selectedBuilding) return false;
        return true;
      });
  }, [beds, rooms, selectedBuilding]);

  // Maintenance summary stats
  const maintenanceSummary = useMemo(() => {
    const total = maintenanceTickets.length;
    const byStatus = {
      NEW: maintenanceTickets.filter(t => t.status === 'NEW').length,
      RECEIVED: maintenanceTickets.filter(t => t.status === 'RECEIVED').length,
      ASSIGNED: maintenanceTickets.filter(t => t.status === 'ASSIGNED').length,
      IN_PROGRESS: maintenanceTickets.filter(t => t.status === 'IN_PROGRESS').length,
      AWAITING_ACCEPTANCE: maintenanceTickets.filter(t => t.status === 'AWAITING_ACCEPTANCE').length,
      COMPLETED: maintenanceTickets.filter(t => t.status === 'COMPLETED').length,
      REJECTED: maintenanceTickets.filter(t => t.status === 'REJECTED').length,
      REOPENED: maintenanceTickets.filter(t => t.status === 'REOPENED').length
    };
    return { total, byStatus };
  }, [maintenanceTickets]);

  // Filtered audit logs
  const filteredAuditLogs = useMemo(() => {
    if (!searchLogTerm.trim()) return auditLogs;
    const q = searchLogTerm.toLowerCase();
    return auditLogs.filter(
      l =>
        l.action.toLowerCase().includes(q) ||
        l.module.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        l.userName.toLowerCase().includes(q)
    );
  }, [auditLogs, searchLogTerm]);

  // Export JSON Backup
  const handleExportJson = () => {
    const backupData = {
      timestamp: new Date().toISOString(),
      system: 'Hệ thống Quản lý Ký túc xá',
      metrics,
      roomsCount: rooms.length,
      studentsCount: students.length,
      residenceRecords,
      transferRecords,
      maintenanceTickets,
      assets,
      auditLogs
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KTX_BaoCao_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Báo cáo Vận hành & Nhật ký Thao tác (Audit Log)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dữ liệu tổng hợp phục vụ thanh tra, kiểm kê, bàn giao cơ sở vật chất và giám sát bảo mật
          </p>
        </div>

        <button
          onClick={handleExportJson}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-xs transition-colors whitespace-nowrap"
        >
          <Download className="w-4 h-4 text-blue-600" />
          <span>Xuất dữ liệu Sao lưu (JSON)</span>
        </button>
      </div>

      {/* Report Tabs */}
      <div className="flex p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs w-full overflow-x-auto">
        <button
          onClick={() => setActiveReportTab('VACANT_BEDS')}
          className={`flex-1 min-w-[150px] py-2 font-semibold rounded-md transition-colors ${
            activeReportTab === 'VACANT_BEDS'
              ? 'bg-white text-blue-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Danh sách Giường trống ({vacantBedsList.length})
        </button>
        <button
          onClick={() => setActiveReportTab('ROOM_STUDENTS')}
          className={`flex-1 min-w-[150px] py-2 font-semibold rounded-md transition-colors ${
            activeReportTab === 'ROOM_STUDENTS'
              ? 'bg-white text-blue-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Sinh viên theo Phòng
        </button>
        <button
          onClick={() => setActiveReportTab('MAINTENANCE_STATS')}
          className={`flex-1 min-w-[150px] py-2 font-semibold rounded-md transition-colors ${
            activeReportTab === 'MAINTENANCE_STATS'
              ? 'bg-white text-blue-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Thống kê Báo hỏng ({maintenanceTickets.length})
        </button>
        <button
          onClick={() => setActiveReportTab('AUDIT_LOGS')}
          className={`flex-1 min-w-[150px] py-2 font-semibold rounded-md transition-colors ${
            activeReportTab === 'AUDIT_LOGS'
              ? 'bg-white text-blue-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Nhật ký Kiểm toán ({auditLogs.length})
        </button>
      </div>

      {/* Tab 1: Vacant Beds Report */}
      {activeReportTab === 'VACANT_BEDS' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Báo cáo Danh sách Giường còn trống sẵn sàng tiếp nhận
              </h3>
              <p className="text-xs text-slate-500">
                Toàn KTX hiện còn <strong className="text-emerald-600 font-mono">{metrics.vacantBeds}</strong> giường trống tại các phòng sinh viên đang hoạt động
              </p>
            </div>

            <select
              value={selectedBuilding}
              onChange={e => setSelectedBuilding(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700"
            >
              <option value="ALL">Tất cả tòa nhà</option>
              <option value="T1">Tòa Nhà 1 (Khu A)</option>
              <option value="T2">Tòa Nhà 2 (Khu B)</option>
            </select>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="px-4 py-2.5">Tòa nhà</th>
                  <th className="px-4 py-2.5">Tầng</th>
                  <th className="px-4 py-2.5">Phòng</th>
                  <th className="px-4 py-2.5">Mã Giường</th>
                  <th className="px-4 py-2.5">Quy định Giới tính</th>
                  <th className="px-4 py-2.5">Trạng thái phòng</th>
                  <th className="px-4 py-2.5 text-right">Tình trạng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vacantBedsList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      {item.buildingId === 'T1' ? 'Tòa Nhà 1' : 'Tòa Nhà 2'}
                    </td>
                    <td className="px-4 py-2.5 font-mono">Tầng {item.floor}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-blue-700">
                      {item.roomCode}
                    </td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-slate-800">
                      Giường {item.bedNumber}
                    </td>
                    <td className="px-4 py-2.5">
                      {item.gender === 'FEMALE' ? 'Nữ' : item.gender === 'MALE' ? 'Nam' : 'Tất cả'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="text-emerald-700 font-semibold text-[11px]">Đang hoạt động</span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        SẴN SÀNG
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Students by Room */}
      {activeReportTab === 'ROOM_STUDENTS' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
            Báo cáo Danh sách Sinh viên theo từng Phòng
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.filter(r => r.type === 'STUDENT').slice(0, 15).map(room => {
              const roomStudents = students.filter(s => s.currentRoomId === room.id && s.status === 'ACTIVE');

              return (
                <div key={room.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 text-xs">
                  <div className="flex items-center justify-between font-mono mb-2">
                    <span className="font-bold text-slate-900 text-sm">{room.roomCode}</span>
                    <span className="text-slate-500 font-medium">
                      {roomStudents.length} / {room.totalApprovedBeds} chỗ
                    </span>
                  </div>

                  <div className="space-y-1">
                    {roomStudents.map(s => (
                      <div key={s.id} className="flex justify-between items-center text-[11px] py-0.5 border-b border-slate-100 last:border-0">
                        <span className="font-medium text-slate-800 truncate">{s.fullName}</span>
                        <span className="font-mono text-blue-700 shrink-0 font-semibold">{s.currentBedNumber}</span>
                      </div>
                    ))}
                    {roomStudents.length === 0 && (
                      <p className="text-slate-400 italic text-[11px]">Phòng hiện chưa có sinh viên</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Maintenance Stats */}
      {activeReportTab === 'MAINTENANCE_STATS' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-5">
          <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
            Thống kê Tình hình Xử lý Báo hỏng & Sửa chữa thiết bị KTX
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-500 block">Tổng số phiếu đã tiếp nhận:</span>
              <span className="font-mono text-xl font-bold text-slate-900">
                {maintenanceSummary.total}
              </span>
            </div>
            <div className="p-3 bg-rose-50 rounded-lg border border-rose-100">
              <span className="text-rose-700 block">1. Mới tạo / Chờ phân công:</span>
              <span className="font-mono text-xl font-bold text-rose-800">
                {maintenanceSummary.byStatus.NEW + maintenanceSummary.byStatus.RECEIVED}
              </span>
            </div>
            <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
              <span className="text-amber-700 block">2. Đang sửa chữa:</span>
              <span className="font-mono text-xl font-bold text-amber-800">
                {maintenanceSummary.byStatus.IN_PROGRESS + maintenanceSummary.byStatus.ASSIGNED}
              </span>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100">
              <span className="text-emerald-700 block">3. Đã nghiệm thu hoàn tất:</span>
              <span className="font-mono text-xl font-bold text-emerald-800">
                {maintenanceSummary.byStatus.COMPLETED}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Audit Logs */}
      {activeReportTab === 'AUDIT_LOGS' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Nhật ký Kiểm toán Hoạt động Hệ thống (Audit Trail)
              </h3>
              <p className="text-xs text-slate-500">
                Ghi nhận mọi thao tác thay đổi phòng, sinh viên, chuyển phòng, tài sản và phê duyệt
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm thao tác, phân hệ, người dùng..."
                value={searchLogTerm}
                onChange={e => setSearchLogTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="px-4 py-3">Thời điểm</th>
                  <th className="px-4 py-3">Người thực hiện</th>
                  <th className="px-4 py-3">Vai trò</th>
                  <th className="px-4 py-3">Phân hệ</th>
                  <th className="px-4 py-3">Hành động</th>
                  <th className="px-4 py-3">Nội dung chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {filteredAuditLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-2.5 text-slate-500 text-[11px] whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">
                      {log.userName}
                    </td>
                    <td className="px-4 py-2.5 text-[10px]">
                      <span className={`px-1.5 py-0.5 rounded font-bold ${
                        log.userRole === 'ADMIN' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {log.userRole}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-sans text-slate-600">
                      {log.module}
                    </td>
                    <td className="px-4 py-2.5 font-sans font-semibold text-blue-700">
                      {log.action}
                    </td>
                    <td className="px-4 py-2.5 font-sans text-slate-700 max-w-sm truncate">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
