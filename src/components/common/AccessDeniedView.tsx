import React from 'react';
import { ShieldAlert, ArrowLeft, Lock, ArrowRight } from 'lucide-react';
import { useDorm } from '../../context/DormContext';

export const AccessDeniedView: React.FC = () => {
  const { currentUser, setActiveTab, deniedTabAttempt } = useDorm();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4 ring-8 ring-rose-50 shadow-sm">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 mb-2">
        MÃ LỖI: HTTP 403 FORBIDDEN
      </span>

      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
        Truy cập bị từ chối — Quyền hạn không đủ
      </h2>

      <p className="text-xs sm:text-sm text-slate-600 max-w-md mt-2 leading-relaxed">
        Tài khoản <strong>{currentUser?.fullName}</strong> ({currentUser?.role}) không có thẩm quyền truy cập phân hệ{' '}
        <span className="font-mono text-rose-700 font-semibold">{deniedTabAttempt || 'Quản trị viên'}</span>.
      </p>

      <div className="mt-4 p-3 bg-slate-100 rounded-lg border border-slate-200 text-xs text-slate-600 max-w-lg text-left space-y-1">
        <p className="font-semibold text-slate-800 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-slate-600" />
          <span>Nguyên tắc bảo vệ Backend:</span>
        </p>
        <p>• Phân quyền được kiểm tra và thực thi độc quyền tại tầng Middleware máy chủ.</p>
        <p>• Sinh viên không được phép quản lý dữ liệu toàn KTX, duyệt yêu cầu, chuyển phòng hoặc xem thông tin của người khác.</p>
        <p>• Mọi nỗ lực truy cập trái phép đều được ghi nhận vào Nhật ký kiểm toán bảo mật (Audit Log).</p>
      </div>

      <div className="mt-6 flex gap-3">
        {currentUser?.role === 'STUDENT' ? (
          <button
            onClick={() => setActiveTab('student_portal')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay về Cổng thông tin Sinh viên</span>
          </button>
        ) : (
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay về Dashboard Quản trị</span>
          </button>
        )}
      </div>
    </div>
  );
};
