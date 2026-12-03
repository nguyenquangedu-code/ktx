import React, { useState, useMemo } from 'react';
import {
  PackageCheck,
  Search,
  Filter,
  Plus,
  QrCode,
  ArrowRightLeft,
  AlertTriangle,
  History,
  CheckCircle2,
  Package,
  Layers,
  ArrowDownToLine,
  ArrowUpFromLine,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { Asset, AssetTransaction } from '../../types';
import { QrCodeModal } from '../common/QrCodeModal';

export const AssetsModule: React.FC = () => {
  const {
    assets,
    rooms,
    assetTransactions,
    adjustAssetStock,
    currentUser
  } = useDorm();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeTabSub, setActiveTabSub] = useState<'LIST' | 'TRANSACTIONS'>('LIST');

  // Stock Adjustment Modal
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustTargetAsset, setAdjustTargetAsset] = useState<Asset | null>(null);
  const [adjustAction, setAdjustAction] = useState<AssetTransaction['type']>('DAMAGE_RECORD');
  const [adjustQuantity, setAdjustQuantity] = useState<number>(1);
  const [adjustRoomId, setAdjustRoomId] = useState<string>('');
  const [adjustReason, setAdjustReason] = useState<string>('');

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

  // Filtered Assets
  const filteredAssets = useMemo(() => {
    return assets.filter(a => {
      if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = a.code.toLowerCase().includes(q);
        const matchName = a.name.toLowerCase().includes(q);
        if (!matchCode && !matchName) return false;
      }
      return true;
    });
  }, [assets, selectedCategory, searchQuery]);

  const handleOpenAdjust = (asset: Asset, action: AssetTransaction['type'] = 'DAMAGE_RECORD') => {
    setAdjustTargetAsset(asset);
    setAdjustAction(action);
    setAdjustQuantity(1);
    setAdjustRoomId(rooms[0]?.id || '');
    setAdjustReason('');
    setIsAdjustModalOpen(true);
  };

  const handleOpenQr = (asset: Asset) => {
    setQrModalData({
      isOpen: true,
      title: `Tem QR Tài sản KTX`,
      subtitle: asset.name,
      code: asset.qrCode,
      metadata: [
        { label: 'Mã tài sản', value: asset.code },
        { label: 'Nhóm danh mục', value: asset.categoryName },
        { label: 'Tổng số lượng', value: `${asset.totalQuantity} ${asset.unit}` },
        { label: 'Tình trạng tốt', value: `${asset.goodQuantity} ${asset.unit}` }
      ]
    });
  };

  const handleExecuteAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTargetAsset) return;
    if (!adjustReason.trim()) {
      alert('Bắt buộc phải nhập lý do điều chỉnh để lưu vết kiểm toán!');
      return;
    }

    adjustAssetStock(
      adjustTargetAsset.id,
      adjustRoomId,
      adjustQuantity,
      adjustReason.trim(),
      adjustAction
    );

    setIsAdjustModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Quản lý Tài sản, Thiết bị & QR Code
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi trang thiết bị nội thất, điện nước, PCCC; bắt buộc ghi nhận lý do và người thực hiện khi điều chuyển/báo hỏng
          </p>
        </div>

        {/* Sub Tabs */}
        <div className="flex items-center gap-2">
          <div className="flex p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setActiveTabSub('LIST')}
              className={`px-3 py-1.5 font-semibold rounded-md transition-colors ${
                activeTabSub === 'LIST'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Danh mục tài sản ({assets.length})
            </button>
            <button
              onClick={() => setActiveTabSub('TRANSACTIONS')}
              className={`px-3 py-1.5 font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                activeTabSub === 'TRANSACTIONS'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Nhật ký biến động ({assetTransactions.length})</span>
            </button>
          </div>
        </div>
      </div>

      {activeTabSub === 'LIST' ? (
        <>
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm theo Mã tài sản (TS-...), Tên thiết bị..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">Tất cả danh mục</option>
                <option value="FURNITURE">Nội thất phòng (Giường, bàn, tủ)</option>
                <option value="ELECTRONICS">Thiết bị điện (Quạt trần, đèn)</option>
                <option value="SANITARY">Thiết bị vệ sinh (Bình nóng lạnh)</option>
                <option value="SAFETY">An toàn & PCCC</option>
              </select>
            </div>
          </div>

          {/* Asset Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAssets.map(asset => {
              const goodPercent = Math.round((asset.goodQuantity / asset.totalQuantity) * 100);

              return (
                <div
                  key={asset.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {asset.code}
                        </span>
                        <h3 className="font-bold text-slate-900 text-sm mt-1.5">
                          {asset.name}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Danh mục: {asset.categoryName}
                        </p>
                      </div>

                      <button
                        onClick={() => handleOpenQr(asset)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Xem & in mã QR"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quantity Metrics */}
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 my-3 text-xs space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Tổng quản lý:</span>
                        <span className="font-bold text-slate-900 font-mono text-sm tabular-nums">
                          {asset.totalQuantity} {asset.unit}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-emerald-700">Tốt / Đang dùng:</span>
                        <span className="font-semibold text-emerald-700 font-mono tabular-nums">
                          {asset.goodQuantity} {asset.unit} ({goodPercent}%)
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-rose-700">Báo hỏng / Cần sửa:</span>
                        <span className="font-semibold text-rose-700 font-mono tabular-nums">
                          {asset.damagedQuantity} {asset.unit}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-1.5 rounded-full"
                          style={{ width: `${goodPercent}%` }}
                        />
                      </div>
                    </div>

                    {asset.notes && (
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        {asset.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100 mt-3">
                    <button
                      onClick={() => handleOpenAdjust(asset, 'DAMAGE_RECORD')}
                      className="flex-1 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors flex items-center justify-center gap-1"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Báo hỏng</span>
                    </button>
                    <button
                      onClick={() => handleOpenAdjust(asset, 'TRANSFER')}
                      className="flex-1 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      <span>Điều chuyển</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Asset Transactions Table */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              Nhật ký Thay đổi & Biến động Tài sản có Lưu vết
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tất cả các hành động nhập kho, cấp phát, điều chuyển, báo hỏng và thanh lý đều yêu cầu lý do và người chịu trách nhiệm.
            </p>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="px-4 py-3">Thời gian</th>
                  <th className="px-4 py-3">Loại nghiệp vụ</th>
                  <th className="px-4 py-3">Tên tài sản</th>
                  <th className="px-4 py-3">Số lượng</th>
                  <th className="px-4 py-3">Phòng liên quan</th>
                  <th className="px-4 py-3">Lý do điều chỉnh</th>
                  <th className="px-4 py-3">Người thực hiện</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assetTransactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-slate-500">
                      {tx.timestamp}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        tx.type === 'DAMAGE_RECORD'
                          ? 'bg-rose-100 text-rose-800'
                          : tx.type === 'TRANSFER'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-100 text-slate-800'
                      }`}>
                        {tx.typeName}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {tx.assetName}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-800">
                      {tx.quantity}
                    </td>
                    <td className="px-4 py-3 font-mono text-blue-700">
                      {tx.fromRoomCode || 'Kho'}
                    </td>
                    <td className="px-4 py-3 text-slate-700 max-w-xs truncate">
                      {tx.reason}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {tx.performedBy}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Adjust Asset Stock Modal */}
      {isAdjustModalOpen && adjustTargetAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Điều chỉnh & Ghi nhận Tài sản
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Tài sản: <strong>{adjustTargetAsset.name}</strong> ({adjustTargetAsset.code})
            </p>

            <form onSubmit={handleExecuteAdjust} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nghiệp vụ</label>
                <select
                  value={adjustAction}
                  onChange={e => setAdjustAction(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="DAMAGE_RECORD">Ghi nhận hư hỏng</option>
                  <option value="TRANSFER">Điều chuyển sang phòng khác</option>
                  <option value="RECALL">Thu hồi về kho bảo quản</option>
                  <option value="STOCK_ADJUST">Điều chỉnh kiểm kê thực tế</option>
                  <option value="DISPOSAL">Thanh lý tài sản hỏng nặng</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số lượng ({adjustTargetAsset.unit})</label>
                  <input
                    type="number"
                    min={1}
                    max={adjustTargetAsset.totalQuantity}
                    required
                    value={adjustQuantity}
                    onChange={e => setAdjustQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phòng áp dụng</label>
                  <select
                    value={adjustRoomId}
                    onChange={e => setAdjustRoomId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {rooms.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.roomCode} ({r.name})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Lý do bắt buộc (Bảo đảm lưu vết Audit Log) *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="VD: Kiểm tra phát hiện gãy chốt quạt, cần thay thế mới..."
                  value={adjustReason}
                  onChange={e => setAdjustReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                >
                  Xác nhận ghi nhận
                </button>
              </div>
            </form>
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
