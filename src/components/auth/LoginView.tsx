import React, { useState } from 'react';
import {
  Building2,
  Lock,
  User,
  ShieldCheck,
  GraduationCap,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { useDorm } from '../../context/DormContext';

export const LoginView: React.FC = () => {
  const { login } = useDorm();

  const [loginRoleTab, setLoginRoleTab] = useState<'STUDENT' | 'ADMIN'>('STUDENT');
  const [username, setUsername] = useState('SV2023001');
  const [password, setPassword] = useState('Sv@2023001!');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await login(username.trim(), password);
      if (!res.success) {
        setErrorMessage(res.message || 'Đăng nhập không thành công.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDemoAccount = (
    u: string,
    p: string,
    role: 'STUDENT' | 'ADMIN',
    note?: string
  ) => {
    setLoginRoleTab(role);
    setUsername(u);
    setPassword(p);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background subtle mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Building2 className="w-8 h-8" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-white">
          HỆ THỐNG QUẢN LÝ KÝ TÚC XÁ
        </h2>
        <p className="mt-1 text-center text-xs text-slate-400">
          Cổng Đăng nhập Xác thực An toàn & Phân quyền Truy cập (RBAC)
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg relative z-10">
        <div className="bg-slate-800/90 backdrop-blur-md py-8 px-6 sm:px-10 shadow-2xl rounded-2xl border border-slate-700 space-y-6">
          {/* Role selector tabs */}
          <div className="flex rounded-xl bg-slate-900/80 p-1 border border-slate-700">
            <button
              type="button"
              onClick={() => {
                setLoginRoleTab('STUDENT');
                setUsername('SV2023001');
                setPassword('Sv@2023001!');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 ${
                loginRoleTab === 'STUDENT'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Sinh viên nội trú</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLoginRoleTab('ADMIN');
                setUsername('admin_ktx');
                setPassword('Admin@KTX2026!');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 ${
                loginRoleTab === 'ADMIN'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Ban Quản lý (Admin)</span>
            </button>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {loginRoleTab === 'STUDENT' ? 'Mã sinh viên *' : 'Tên tài khoản Quản trị *'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder={loginRoleTab === 'STUDENT' ? 'VD: SV2023001' : 'VD: admin_ktx'}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-900/60 border border-slate-700 rounded-lg text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Mật khẩu đăng nhập *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu an toàn..."
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-900/60 border border-slate-700 rounded-lg text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg shadow-md transition-colors flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Đang xác thực Backend...' : 'Đăng nhập vào Hệ thống'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Test Credential Buttons */}
          <div className="pt-4 border-t border-slate-700/80 space-y-2">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center">
              Tài khoản mẫu kiểm thử nhanh:
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  handleSelectDemoAccount(
                    'admin_ktx',
                    'Admin@KTX2026!',
                    'ADMIN',
                    'Quản trị viên toàn KTX'
                  )
                }
                className="p-2 rounded-lg bg-slate-900/70 hover:bg-slate-900 border border-slate-700 text-left text-slate-300 hover:text-white transition-colors"
              >
                <div className="font-bold text-blue-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Hồ Công Tuyến (Admin)</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  admin_ktx / Admin@KTX2026!
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleSelectDemoAccount(
                    'SV2023001',
                    'Sv@2023001!',
                    'STUDENT',
                    'Nguyễn Văn An (P.A101)'
                  )
                }
                className="p-2 rounded-lg bg-slate-900/70 hover:bg-slate-900 border border-slate-700 text-left text-slate-300 hover:text-white transition-colors"
              >
                <div className="font-bold text-emerald-400 flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Sinh viên 1</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  SV2023001 (Nguyễn Văn An)
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleSelectDemoAccount(
                    'SV2023015',
                    'Sv@2023015!',
                    'STUDENT',
                    'Lê Thị Mai (P.B201)'
                  )
                }
                className="p-2 rounded-lg bg-slate-900/70 hover:bg-slate-900 border border-slate-700 text-left text-slate-300 hover:text-white transition-colors"
              >
                <div className="font-bold text-indigo-400 flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Sinh viên 2</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  SV2023015 (Lê Thị Mai)
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleSelectDemoAccount(
                    'SV2023999',
                    'Locked@2026!',
                    'STUDENT',
                    'Tài khoản bị khóa'
                  )
                }
                className="p-2 rounded-lg bg-red-950/40 hover:bg-red-950/60 border border-red-800/40 text-left text-red-200 transition-colors"
              >
                <div className="font-bold text-rose-400 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Tài khoản Khóa</span>
                </div>
                <div className="text-[10px] text-rose-300/70 font-mono mt-0.5">
                  SV2023999 (Test chặn đăng nhập)
                </div>
              </button>
            </div>
          </div>

          {/* Security Architecture Disclosure */}
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700 text-[11px] text-slate-400 space-y-1">
            <p className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-blue-400" />
              <span>Cơ chế bảo mật Backend đã kích hoạt:</span>
            </p>
            <p>
              • Mật khẩu được băm muối (Salted Hash) bằng thuật toán chuẩn <strong>PBKDF2 SHA-512 (10.000 rounds)</strong> tại máy chủ Express.
            </p>
            <p>
              • Giới hạn chống dò mật khẩu (Rate limiting): Tự động khóa 15 phút nếu nhập sai quá 5 lần.
            </p>
            <p>
              • Phiên làm việc cấp Bearer token ngẫu nhiên bằng CSPRNG, kiểm tra quyền hạn cho từng API phía Backend.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
