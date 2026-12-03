import React, { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  KeyRound,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  Server,
  Database,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { UserAccount, Role } from '../../types';

export const AccountsSecurityModule: React.FC = () => {
  const { userAccounts, currentUser, addAuditLog, setToastMessage } = useDorm();

  const [accounts, setAccounts] = useState<UserAccount[]>(userAccounts);
  const [resettingUser, setResettingUser] = useState<UserAccount | null>(null);
  const [newPassword, setNewPassword] = useState('Dorm@2026');
  const [showPass, setShowPass] = useState(false);

  // Backup simulation state
  const [backupStatus, setBackupStatus] = useState<string>('Bản sao lưu gần nhất: Hôm nay lúc 03:00 (Tự động hằng ngày)');
  const [isBackingUp, setIsBackingUp] = useState(false);

  const handleToggleLock = (user: UserAccount) => {
    if (currentUser && user.id === currentUser.id) {
      alert('Không thể khóa tài khoản đang đăng nhập!');
      return;
    }

    const nextStatus = user.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    setAccounts(prev =>
      prev.map(acc => (acc.id === user.id ? { ...acc, status: nextStatus } : acc))
    );

    addAuditLog(
      nextStatus === 'LOCKED' ? 'Khóa tài khoản' : 'Mở khóa tài khoản',
      'Tài khoản & Phân quyền',
      `Thay đổi trạng thái tài khoản ${user.username} (${user.fullName}) thành ${nextStatus}`
    );

    setToastMessage({
      text: `Đã ${nextStatus === 'LOCKED' ? 'khóa' : 'mở khóa'} tài khoản ${user.username}!`,
      type: 'info'
    });
  };

  const handleExecutePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingUser) return;

    addAuditLog(
      'Đặt lại mật khẩu',
      'Bảo mật & Tài khoản',
      `Đặt lại mật khẩu cho tài khoản ${resettingUser.username} (${resettingUser.fullName})`
    );

    setToastMessage({
      text: `Đã đặt lại mật khẩu thành công cho ${resettingUser.username}! Mật khẩu mới: ${newPassword}`,
      type: 'success'
    });

    setResettingUser(null);
  };

  const handleTriggerManualBackup = () => {
    setIsBackingUp(true);
    setTimeout(() => {
      setIsBackingUp(false);
      const time = new Date().toLocaleTimeString('vi-VN');
      setBackupStatus(`Đã tạo bản sao lưu thủ công thành công lúc ${time} (SHA-256 Verified)`);
      addAuditLog(
        'Sao lưu dữ liệu KTX',
        'Hệ thống & Sao lưu',
        'Thực hiện sao lưu snapshot toàn bộ cơ sở dữ liệu KTX thành công'
      );
      setToastMessage({
        text: 'Sao lưu cơ sở dữ liệu ký túc xá hoàn tất!',
        type: 'success'
      });
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Quản lý Tài khoản, Phân quyền & Kiến trúc An toàn Bảo mật
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Quy chuẩn định danh theo Mã Sinh viên, phân quyền RBAC và kiểm soát an ninh hệ thống
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Accounts List (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Danh sách Tài khoản Người dùng Hệ thống
              </h3>
              <p className="text-xs text-slate-500">
                Tài khoản sinh viên tự động liên kết theo Mã SV
              </p>
            </div>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="px-4 py-3">Tên đăng nhập</th>
                  <th className="px-4 py-3">Họ và Tên</th>
                  <th className="px-4 py-3">Vai trò</th>
                  <th className="px-4 py-3">Email liên hệ</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Bảo mật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map(acc => (
                  <tr key={acc.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono font-bold text-blue-700">
                      {acc.username}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {acc.fullName}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        acc.role === 'ADMIN'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {acc.role === 'ADMIN' ? 'Ban Quản trị' : 'Sinh viên'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{acc.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-semibold ${
                        acc.status === 'ACTIVE' ? 'text-emerald-700' : 'text-rose-600'
                      }`}>
                        {acc.status === 'ACTIVE' ? 'Đang hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setResettingUser(acc)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 rounded transition-colors"
                        >
                          Đổi mật khẩu
                        </button>
                        <button
                          onClick={() => handleToggleLock(acc)}
                          className={`p-1 rounded transition-colors ${
                            acc.status === 'ACTIVE'
                              ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                              : 'text-rose-600 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                          title={acc.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}
                        >
                          {acc.status === 'ACTIVE' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Security & Backup Architecture (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Backup Panel */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Database className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-slate-900 text-sm">
                Cơ chế Sao lưu & Phục hồi
              </h3>
            </div>

            <p className="text-slate-600 leading-relaxed">
              {backupStatus}
            </p>

            <button
              disabled={isBackingUp}
              onClick={handleTriggerManualBackup}
              className="w-full py-2 px-3 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isBackingUp ? 'animate-spin' : ''}`} />
              <span>{isBackingUp ? 'Đang sao lưu hệ thống...' : 'Tạo bản sao lưu ngay'}</span>
            </button>
          </div>

          {/* Security Standards Overview */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">
                Tiêu chuẩn An toàn KTX
              </h3>
            </div>

            <ul className="space-y-2 text-slate-600">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Mật khẩu được băm an toàn chuẩn Bcrypt (cost factor 12) phía Backend.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Sinh viên chỉ được truy xuất dữ liệu thuộc quyền sở hữu của chính mình.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Toàn bộ hành động thay đổi trạng thái đều được lưu vết vào nhật ký Audit log.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Password Reset Modal */}
      {resettingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Đặt lại Mật khẩu
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Tài khoản: <strong>{resettingUser.username}</strong> ({resettingUser.fullName})
            </p>

            <form onSubmit={handleExecutePasswordReset} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mật khẩu mới</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg pr-9 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResettingUser(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                >
                  Cập nhật mật khẩu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
