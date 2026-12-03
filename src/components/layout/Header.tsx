import React, { useState } from 'react';
import { 
  Building2, 
  Shield, 
  GraduationCap, 
  RotateCcw, 
  QrCode, 
  Bell, 
  Menu,
  LogOut,
  KeyRound,
  ShieldAlert,
  TestTube2,
  Lock,
  User
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';
import { QrScannerModal } from '../common/QrScannerModal';

interface HeaderProps {
  onMobileMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMobileMenuToggle }) => {
  const { 
    currentUser,
    currentRole,
    logout,
    changePassword,
    resetDemoData, 
    metrics,
    activeTab,
    setActiveTab
  } = useDorm();

  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passError, setPassError] = useState<string | null>(null);

  const tabLabels: Record<string, string> = {
    dashboard: 'Tổng quan hệ thống',
    buildings_rooms: 'Tòa nhà, Phòng & Giường',
    students: 'Hồ sơ sinh viên',
    room_transfer: 'Quy trình Chuyển phòng',
    assets: 'Tài sản & Thiết bị',
    inventory_handover: 'Kiểm kê & Bàn giao',
    maintenance: 'Báo hỏng & Sửa chữa',
    announcements: 'Thông báo & Tin tức',
    feedback: 'Phản hồi & Kiến nghị',
    accounts_security: 'Tài khoản & Phân quyền',
    reports: 'Báo cáo vận hành & Nhật ký',
    roadmap: 'Lộ trình phát triển',
    student_portal: 'Cổng thông tin Sinh viên',
    security_tests: 'Kiểm thử Bảo mật Backend (8 Kịch bản)',
    access_denied: 'Truy cập bị từ chối'
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);

    if (newPassword !== confirmPassword) {
      setPassError('Mật khẩu xác nhận không khớp.');
      return;
    }

    if (newPassword.length < 8) {
      setPassError('Mật khẩu mới phải có tối thiểu 8 ký tự.');
      return;
    }

    const res = await changePassword(oldPassword, newPassword);
    if (res.success) {
      setIsPasswordModalOpen(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setPassError(res.message);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6">
        {/* Zone 1: Brand wordmark & mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onMobileMenuToggle}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            aria-label="Mở menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                Quản lý Ký túc xá
              </span>
            </div>
          </div>
        </div>

        {/* Zone 2: Context breadcrumbs */}
        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 font-medium">
          <span>Ký túc xá Đại học</span>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 font-semibold">{tabLabels[activeTab] || 'Quản lý'}</span>
          {currentRole === 'ADMIN' && metrics.newTicketsCount > 0 && (
            <button
              onClick={() => setActiveTab('maintenance')}
              className="ml-3 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold hover:bg-amber-100 transition-colors"
            >
              <Bell className="w-3.5 h-3.5 text-amber-600" />
              <span>{metrics.newTicketsCount} báo hỏng mới</span>
            </button>
          )}
        </div>

        {/* Zone 3: Actions & Authenticated Account */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Security Test Suite Quick Access */}
          <button
            onClick={() => setActiveTab('security_tests')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors border ${
              activeTab === 'security_tests'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'text-slate-700 bg-slate-100 hover:bg-slate-200 border-slate-200'
            }`}
            title="Chạy bộ 8 bài test bảo mật backend"
          >
            <TestTube2 className="w-4 h-4 text-blue-600 group-hover:text-white" />
            <span className="hidden sm:inline">Kiểm thử 8 Test</span>
          </button>

          {/* Quick QR Scanner Demo */}
          <button
            onClick={() => setIsQrScannerOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            title="Quét mã QR phòng hoặc tài sản"
          >
            <QrCode className="w-4 h-4 text-blue-600" />
            <span className="hidden sm:inline">Quét QR</span>
          </button>

          {/* Reset Demo Data Button */}
          {currentRole === 'ADMIN' && (
            <button
              onClick={resetDemoData}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200"
              title="Khôi phục dữ liệu mẫu ban đầu (41 phòng SV, 304 giường, 279 sinh viên)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Dữ liệu gốc</span>
            </button>
          )}

          {/* User Account Info & Role Badge */}
          {currentUser && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full text-white flex items-center justify-center text-xs font-bold ring-2 ${
                  currentUser.role === 'ADMIN'
                    ? 'bg-blue-600 ring-blue-500/30'
                    : 'bg-emerald-600 ring-emerald-500/30'
                }`}>
                  {currentUser.role === 'ADMIN' ? 'AD' : 'SV'}
                </div>
                <div className="hidden xl:block text-left">
                  <p className="text-xs font-semibold text-slate-900 leading-none truncate max-w-[130px]">
                    {currentUser.fullName}
                  </p>
                  <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                    {currentUser.role === 'ADMIN' ? 'Admin Quản trị' : `Mã SV: ${currentUser.username}`}
                  </p>
                </div>
              </div>

              {/* Change Password */}
              <button
                onClick={() => setIsPasswordModalOpen(true)}
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Đổi mật khẩu tài khoản"
              >
                <KeyRound className="w-4 h-4" />
              </button>

              {/* Logout */}
              <button
                onClick={logout}
                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                title="Đăng xuất khỏi hệ thống"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full border border-slate-200 p-6 animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-blue-600" />
              <span>Đổi Mật khẩu Cá nhân</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Mật khẩu mới được băm muối PBKDF2 SHA-512 tại máy chủ backend.
            </p>

            {passError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs mb-3">
                {passError}
              </div>
            )}

            <form onSubmit={handleChangePasswordSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Mật khẩu hiện tại *</label>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={e => setOldPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Mật khẩu mới (Tối thiểu 8 ký tự) *</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Xác nhận mật khẩu mới *</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                >
                  Lưu mật khẩu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Scanner Modal */}
      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
      />
    </>
  );
};
