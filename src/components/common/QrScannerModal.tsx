import React, { useState } from 'react';
import { X, QrCode, ArrowRight, Building, CheckCircle2, Box } from 'lucide-react';
import { useDorm } from '../../context/DormContext';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({ isOpen, onClose }) => {
  const { rooms, assets, setSelectedRoomId, setActiveTab, setToastMessage } = useDorm();
  const [selectedScanTarget, setSelectedScanTarget] = useState<string>('KTX-ROOM-A101');
  const [scanType, setScanType] = useState<'ROOM' | 'ASSET'>('ROOM');

  if (!isOpen) return null;

  const handleExecuteScan = () => {
    if (scanType === 'ROOM') {
      const room = rooms.find(r => r.qrCode === selectedScanTarget);
      if (room) {
        setSelectedRoomId(room.id);
        setActiveTab('buildings_rooms');
        setToastMessage({
          text: `Đã quét thành công mã phòng ${room.roomCode} - ${room.name}`,
          type: 'success'
        });
        onClose();
      }
    } else {
      const asset = assets.find(a => a.qrCode === selectedScanTarget);
      if (asset) {
        setActiveTab('assets');
        setToastMessage({
          text: `Đã quét thành công mã tài sản: ${asset.name} (${asset.code})`,
          type: 'success'
        });
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">Mô phỏng Quét mã QR KTX</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-600">
            Hỗ trợ sinh viên và cán bộ quét nhanh mã QR gắn tại cửa phòng hoặc tem tài sản để tra cứu thông tin, gửi báo hỏng hoặc kiểm kê tức thì.
          </p>

          <div className="flex rounded-lg bg-slate-100 p-1">
            <button
              onClick={() => {
                setScanType('ROOM');
                setSelectedScanTarget('KTX-ROOM-A101');
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 ${
                scanType === 'ROOM' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building className="w-4 h-4" />
              <span>Quét mã QR Phòng</span>
            </button>
            <button
              onClick={() => {
                setScanType('ASSET');
                setSelectedScanTarget('KTX-ASSET-QUAT-TRAN');
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 ${
                scanType === 'ASSET' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Box className="w-4 h-4" />
              <span>Quét mã QR Tài sản</span>
            </button>
          </div>

          {/* Camera Viewport Simulation */}
          <div className="relative aspect-video bg-slate-900 rounded-lg overflow-hidden flex flex-col items-center justify-center border-2 border-dashed border-blue-400/60 p-4">
            <div className="w-40 h-40 border-2 border-emerald-400 rounded-lg relative flex items-center justify-center">
              <span className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-emerald-400"></span>
              <span className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-emerald-400"></span>
              <span className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-emerald-400"></span>
              <span className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-emerald-400"></span>
              <QrCode className="w-16 h-16 text-emerald-400/70 animate-pulse" />
            </div>
            <p className="text-[11px] text-slate-300 mt-2 font-mono">
              Đang nhận diện camera: {selectedScanTarget}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Chọn mẫu mã QR để kiểm tra:
            </label>
            {scanType === 'ROOM' ? (
              <select
                value={selectedScanTarget}
                onChange={e => setSelectedScanTarget(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {rooms.slice(0, 15).map(room => (
                  <option key={room.id} value={room.qrCode}>
                    [{room.roomCode}] {room.name} ({room.type === 'MANAGEMENT' ? 'Phòng QL' : `${room.totalApprovedBeds} giường`})
                  </option>
                ))}
                {rooms.find(r => r.type === 'MANAGEMENT') && (
                  <option value={rooms.find(r => r.type === 'MANAGEMENT')!.qrCode}>
                    [B-QL] Văn phòng Ban Quản lý (Tòa 2)
                  </option>
                )}
              </select>
            ) : (
              <select
                value={selectedScanTarget}
                onChange={e => setSelectedScanTarget(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {assets.map(asset => (
                  <option key={asset.id} value={asset.qrCode}>
                    [{asset.code}] {asset.name} - {asset.categoryName}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Hủy
            </button>
            <button
              onClick={handleExecuteScan}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Xác nhận mở thông tin</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
