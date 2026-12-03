import React, { useState } from 'react';
import {
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Plus,
  Eye,
  Calendar,
  UserCheck,
  ShieldCheck,
  Building,
  History,
  FileText
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { InventorySession, HandoverRecord } from '../../types';

export const InventoryHandoverModule: React.FC = () => {
  const {
    inventorySessions,
    handoverRecords,
    rooms,
    assets,
    createInventorySession,
    submitInventoryLine,
    confirmInventorySession,
    currentUser
  } = useDorm();

  const [activeTabSub, setActiveTabSub] = useState<'INVENTORY' | 'HANDOVER'>('INVENTORY');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    inventorySessions[0]?.id || null
  );

  // New Inventory modal state
  const [isNewSessionModalOpen, setIsNewSessionModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newScope, setNewScope] = useState('ALL');
  const [newNotes, setNewNotes] = useState('');

  // Selected session
  const activeSession = inventorySessions.find(s => s.id === selectedSessionId) || null;

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const scopeRoom = rooms.find(r => r.id === newScope);
    const scopeName = newScope === 'ALL' ? 'Toàn bộ KTX (Tòa 1 & Tòa 2)' : `Phòng ${scopeRoom?.roomCode || ''}`;

    createInventorySession({
      title: newTitle.trim(),
      scope: newScope,
      scopeName,
      notes: newNotes.trim()
    });

    setIsNewSessionModalOpen(false);
    setNewTitle('');
    setNewNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Quản lý Bàn giao & Kiểm kê Tài sản
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Lập đợt kiểm kê định kỳ, tính toán tự động chênh lệch thực tế vs sổ sách và phiếu bàn giao phòng
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setActiveTabSub('INVENTORY')}
              className={`px-3 py-1.5 font-semibold rounded-md transition-colors ${
                activeTabSub === 'INVENTORY'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đợt kiểm kê ({inventorySessions.length})
            </button>
            <button
              onClick={() => setActiveTabSub('HANDOVER')}
              className={`px-3 py-1.5 font-semibold rounded-md transition-colors ${
                activeTabSub === 'HANDOVER'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Phiếu bàn giao ({handoverRecords.length})
            </button>
          </div>

          {activeTabSub === 'INVENTORY' && (
            <button
              onClick={() => setIsNewSessionModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo đợt kiểm kê mới</span>
            </button>
          )}
        </div>
      </div>

      {activeTabSub === 'INVENTORY' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Inventory Sessions List (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              Danh sách Đợt kiểm kê
            </h3>

            {inventorySessions.map(session => {
              const isSelected = selectedSessionId === session.id;
              const hasDiff = session.items.some(i => i.diff !== 0);

              return (
                <div
                  key={session.id}
                  onClick={() => setSelectedSessionId(session.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/20 ring-2 ring-blue-500/20 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-bold text-blue-700">
                      {session.sessionCode}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      session.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {session.status === 'COMPLETED' ? 'Đã nghiệm thu' : 'Đang kiểm kê'}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                    {session.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Phạm vi: {session.scopeName}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-100">
                    <span>{session.date}</span>
                    {hasDiff && (
                      <span className="text-rose-600 font-semibold flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Có chênh lệch
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Selected Session Inventory Sheet (8 cols) */}
          <div className="lg:col-span-8">
            {activeSession ? (
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {activeSession.title}
                      </h3>
                      <span className="font-mono text-xs px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-semibold">
                        {activeSession.sessionCode}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Phạm vi: {activeSession.scopeName} · Người thực hiện: <strong>{activeSession.conductedBy}</strong>
                    </p>
                  </div>

                  {activeSession.status === 'IN_PROGRESS' ? (
                    <button
                      onClick={() => confirmInventorySession(activeSession.id)}
                      className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Chốt & Xác nhận biên bản</span>
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Đã xác nhận bởi {activeSession.confirmedBy}
                    </span>
                  )}
                </div>

                {/* Inventory Table with formula: Chênh lệch = Thực tế - Sổ sách */}
                <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                  <div className="bg-slate-50 p-2.5 border-b border-slate-200 text-slate-600 flex items-center justify-between">
                    <span className="font-semibold">Bảng đối soát Số lượng Sổ sách vs Thực tế:</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      Công thức: Chênh lệch = Số lượng thực tế − Sổ sách
                    </span>
                  </div>

                  <table className="w-full text-left">
                    <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-medium">
                      <tr>
                        <th className="px-3 py-2.5">Tên thiết bị / Tài sản</th>
                        <th className="px-3 py-2.5 text-right font-mono">Sổ sách</th>
                        <th className="px-3 py-2.5 text-right font-mono">Thực tế</th>
                        <th className="px-3 py-2.5 text-right font-mono">Chênh lệch</th>
                        <th className="px-3 py-2.5">Hiện trạng</th>
                        <th className="px-3 py-2.5">Ghi chú đối soát</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeSession.items.map((line, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/60">
                          <td className="px-3 py-2.5 font-medium text-slate-900">
                            {line.assetName}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-700 tabular-nums">
                            {line.bookQuantity}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                            {activeSession.status === 'IN_PROGRESS' ? (
                              <input
                                type="number"
                                min={0}
                                value={line.actualQuantity}
                                onChange={e =>
                                  submitInventoryLine(
                                    activeSession.id,
                                    line.assetId,
                                    Number(e.target.value),
                                    line.condition,
                                    line.note
                                  )
                                }
                                className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-right font-mono font-bold"
                              />
                            ) : (
                              <span className="font-bold text-slate-900">{line.actualQuantity}</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold tabular-nums">
                            <span className={line.diff === 0 ? 'text-slate-400' : line.diff < 0 ? 'text-rose-600' : 'text-emerald-600'}>
                              {line.diff > 0 ? `+${line.diff}` : line.diff}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              line.condition === 'GOOD'
                                ? 'bg-emerald-100 text-emerald-800'
                                : line.condition === 'NEEDS_REPAIR'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}>
                              {line.condition === 'GOOD' ? 'Tốt' : line.condition === 'NEEDS_REPAIR' ? 'Cần sửa' : 'Hư hỏng'}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-slate-500 max-w-xs truncate">
                            {line.note || '---'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {activeSession.notes && (
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs text-slate-600">
                    <strong>Ghi chú tổng kết đợt kiểm kê:</strong> {activeSession.notes}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
                Chọn một đợt kiểm kê từ danh sách bên trái để xem biên bản chi tiết
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Handover Records */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              Biên bản Bàn giao Cơ sở vật chất khi Nhận phòng / Trả phòng
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ký nhận trang thiết bị giữa Ban Quản lý và Sinh viên trước khi nhận giường lưu trú
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {handoverRecords.map(record => (
              <div key={record.id} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {record.code}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">
                      {record.typeName} — {record.studentName} ({record.studentCode})
                    </h4>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    ĐÃ KÝ XÁC NHẬN
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-slate-500 block">Vị trí bàn giao:</span>
                    <span className="font-semibold text-slate-900 font-mono">
                      Phòng {record.roomCode} - Giường {record.bedNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Người đại diện BQL giao:</span>
                    <span className="font-semibold text-slate-900">{record.handoverBy}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Sinh viên nhận:</span>
                    <span className="font-semibold text-slate-900">{record.receiverName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Thời điểm bàn giao:</span>
                    <span className="font-mono text-slate-700">{record.date}</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-1.5">Danh mục trang thiết bị bàn giao:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {record.items.map((item, idx) => (
                      <div key={idx} className="p-2 rounded border border-slate-200 flex justify-between items-center bg-white">
                        <span>{item.name} (x{item.quantity})</span>
                        <span className="text-emerald-700 font-medium text-[11px]">{item.condition}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Inventory Session Modal */}
      {isNewSessionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Tạo Đợt Kiểm kê Tài sản mới
            </h3>

            <form onSubmit={handleCreateSession} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tên đợt kiểm kê *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Kiểm kê định kỳ Quý 4 Tòa 2..."
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phạm vi kiểm kê</label>
                <select
                  value={newScope}
                  onChange={e => setNewScope(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="ALL">Toàn bộ Ký túc xá (41 phòng SV)</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>
                      Riêng Phòng {r.roomCode} ({r.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ghi chú & Chỉ đạo</label>
                <textarea
                  rows={2}
                  placeholder="Mục tiêu đối soát, kiểm tra tình trạng hư hỏng..."
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewSessionModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                >
                  Khởi tạo đợt kiểm kê
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
