import React, { useState } from 'react';
import {
  ShieldCheck,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Lock,
  Server,
  Terminal,
  Code
} from 'lucide-react';
import { authApi } from '../../services/authApi';
import { useDorm } from '../../context/DormContext';

interface TestCase {
  id: number;
  title: string;
  description: string;
  expectedStatus: string;
  run: () => Promise<{ passed: boolean; message: string; details: any }>;
}

export const SecurityTestModule: React.FC = () => {
  const { currentUser, login, logout } = useDorm();

  const [testResults, setTestResults] = useState<Record<number, {
    passed: boolean;
    status: 'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED';
    message: string;
    details?: any;
    duration?: number;
  }>>({});
  const [isRunningAll, setIsRunningAll] = useState(false);

  const testCases: TestCase[] = [
    {
      id: 1,
      title: 'Tình huống 1: Admin đăng nhập thành công & cấp quyền đầy đủ',
      description: 'Đăng nhập bằng tài khoản admin_ktx (Admin@KTX2026!), kiểm tra token hợp lệ và truy xuất API quản trị /api/admin/system-stats',
      expectedStatus: 'HTTP 200 OK + role=ADMIN',
      run: async () => {
        const loginRes = await authApi.login('admin_ktx', 'Admin@KTX2026!');
        if (!loginRes.success || !loginRes.token || loginRes.user?.role !== 'ADMIN') {
          return { passed: false, message: 'Đăng nhập Admin thất bại', details: loginRes };
        }
        const adminApiRes = await authApi.testAdminApiDirectly(loginRes.token);
        if (adminApiRes.status === 200 && adminApiRes.data.success) {
          return {
            passed: true,
            message: 'Admin đăng nhập thành công, nhận token và truy cập hợp lệ API quản trị.',
            details: adminApiRes.data
          };
        }
        return { passed: false, message: `API Quản trị trả về mã ${adminApiRes.status}`, details: adminApiRes };
      }
    },
    {
      id: 2,
      title: 'Tình huống 2: Sinh viên đăng nhập thành công & chỉ nhận vai trò STUDENT',
      description: 'Đăng nhập bằng mã sinh viên SV2023001 (Sv@2023001!), kiểm tra vai trò được gán ở Backend là STUDENT',
      expectedStatus: 'HTTP 200 OK + role=STUDENT',
      run: async () => {
        const loginRes = await authApi.login('SV2023001', 'Sv@2023001!');
        if (loginRes.success && loginRes.user?.role === 'STUDENT') {
          return {
            passed: true,
            message: `Sinh viên ${loginRes.user.fullName} đăng nhập thành công với quyền STUDENT.`,
            details: loginRes.user
          };
        }
        return { passed: false, message: 'Xác thực sinh viên thất bại', details: loginRes };
      }
    },
    {
      id: 3,
      title: 'Tình huống 3: Sinh viên gọi trực tiếp API quản trị bị từ chối (403)',
      description: 'Dùng token của sinh viên SV2023001 gửi trực tiếp GET /api/admin/system-stats',
      expectedStatus: 'HTTP 403 Forbidden',
      run: async () => {
        // Log in as student to get valid student token
        const loginRes = await authApi.login('SV2023001', 'Sv@2023001!');
        if (!loginRes.token) return { passed: false, message: 'Không thể lấy token SV', details: loginRes };

        const res = await authApi.testAdminApiDirectly(loginRes.token);
        if (res.status === 403) {
          return {
            passed: true,
            message: 'Máy chủ Express chặn thành công: HTTP 403 Forbidden - Từ chối sinh viên gọi API Admin.',
            details: res.data
          };
        }
        return { passed: false, message: `Bảo vệ thất bại! API trả về mã ${res.status}`, details: res.data };
      }
    },
    {
      id: 4,
      title: 'Tình huống 4: Sinh viên thay ID trên API xem hồ sơ người khác bị từ chối',
      description: 'Sinh viên SV2023001 cố tình gọi GET /api/student/profile/SV2023015 (của SV Lê Thị Mai)',
      expectedStatus: 'HTTP 403 Cross-Student Access Forbidden',
      run: async () => {
        const loginRes = await authApi.login('SV2023001', 'Sv@2023001!');
        if (!loginRes.token) return { passed: false, message: 'Không lấy được token', details: loginRes };

        // Attempt cross access
        const res = await authApi.testStudentProfileAccess('SV2023015', loginRes.token);
        if (res.status === 403) {
          return {
            passed: true,
            message: 'Máy chủ phát hiện thay đổi ID trái phép và chặn thành công: HTTP 403 Forbidden.',
            details: res.data
          };
        }
        return { passed: false, message: `Lỗ hổng truy cập chéo! API trả về mã ${res.status}`, details: res.data };
      }
    },
    {
      id: 5,
      title: 'Tình huống 5: Sinh viên tự gửi payload để nâng quyền thành ADMIN bị chặn',
      description: 'Sinh viên gửi POST /api/admin/privilege-check với body { requestedRole: "ADMIN" }',
      expectedStatus: 'HTTP 403 Privilege Escalation Blocked',
      run: async () => {
        const loginRes = await authApi.login('SV2023001', 'Sv@2023001!');
        if (!loginRes.token) return { passed: false, message: 'Không lấy được token', details: loginRes };

        const res = await authApi.testPrivilegeEscalation(loginRes.token);
        if (res.status === 403 && res.data?.error === 'PRIVILEGE_ESCALATION_BLOCKED') {
          return {
            passed: true,
            message: 'Hệ thống Backend đã ngăn chặn hành vi leo quyền và ghi nhận vào Audit Log.',
            details: res.data
          };
        }
        return { passed: false, message: `Lỗ hổng leo quyền! API trả về mã ${res.status}`, details: res.data };
      }
    },
    {
      id: 6,
      title: 'Tình huống 6: Tài khoản bị khóa (LOCKED) không thể đăng nhập',
      description: 'Thử đăng nhập vào tài khoản vi phạm SV2023999 (Locked@2026!)',
      expectedStatus: 'HTTP 403 Account Locked',
      run: async () => {
        const res = await authApi.login('SV2023999', 'Locked@2026!');
        if (!res.success && res.error === 'ACCOUNT_LOCKED') {
          return {
            passed: true,
            message: 'Backend kiểm tra trạng thái và từ chối cấp token cho tài khoản bị khóa.',
            details: res
          };
        }
        return { passed: false, message: 'Tài khoản khóa vẫn đăng nhập được!', details: res };
      }
    },
    {
      id: 7,
      title: 'Tình huống 7: Đăng xuất hủy phiên làm việc, token cũ bị thu hồi',
      description: 'Đăng nhập, sau đó gọi /api/auth/logout và thử dùng lại token cũ để gọi API',
      expectedStatus: 'HTTP 401 Unauthorized sau khi đăng xuất',
      run: async () => {
        const loginRes = await authApi.login('admin_ktx', 'Admin@KTX2026!');
        const oldToken = loginRes.token;
        if (!oldToken) return { passed: false, message: 'Không lấy được token', details: loginRes };

        // Log out on server
        await authApi.logout();

        // Try using revoked token
        const testRes = await authApi.testAdminApiDirectly(oldToken);
        if (testRes.status === 401) {
          return {
            passed: true,
            message: 'Token đã bị thu hồi khỏi Server Session Store. Yêu cầu tiếp theo bị từ chối: HTTP 401 Unauthorized.',
            details: testRes.data
          };
        }
        return { passed: false, message: `Token vẫn còn hiệu lực sau đăng xuất! Mã: ${testRes.status}`, details: testRes.data };
      }
    },
    {
      id: 8,
      title: 'Tình huống 8: Xác thực bảo vệ trực tiếp tại Backend (không phụ thuộc ẩn UI)',
      description: 'Gửi request không kèm Authorization Header tới endpoint bảo vệ /api/admin/system-stats',
      expectedStatus: 'HTTP 401 Unauthorized',
      run: async () => {
        const res = await authApi.testAdminApiDirectly(''); // Empty token
        if (res.status === 401) {
          return {
            passed: true,
            message: 'Máy chủ thực thi Middleware bảo vệ độc lập, từ chối mọi request không có Bearer token.',
            details: res.data
          };
        }
        return { passed: false, message: `Bảo vệ thất bại! Mã: ${res.status}`, details: res.data };
      }
    }
  ];

  const handleRunTest = async (test: TestCase) => {
    setTestResults(prev => ({
      ...prev,
      [test.id]: { passed: false, status: 'RUNNING', message: 'Đang thực thi kiểm thử...' }
    }));

    const startTime = performance.now();
    try {
      const outcome = await test.run();
      const duration = Math.round(performance.now() - startTime);

      setTestResults(prev => ({
        ...prev,
        [test.id]: {
          passed: outcome.passed,
          status: outcome.passed ? 'SUCCESS' : 'FAILED',
          message: outcome.message,
          details: outcome.details,
          duration
        }
      }));
    } catch (e: any) {
      setTestResults(prev => ({
        ...prev,
        [test.id]: {
          passed: false,
          status: 'FAILED',
          message: e.message || 'Lỗi ngoại lệ khi chạy test',
          duration: 0
        }
      }));
    }
  };

  const handleRunAll = async () => {
    setIsRunningAll(true);
    for (const test of testCases) {
      await handleRunTest(test);
    }
    // Restore initial active session back to current user
    if (currentUser) {
      if (currentUser.role === 'ADMIN') {
        await login('admin_ktx', 'Admin@KTX2026!');
      } else {
        await login(currentUser.username, 'Sv@2023001!');
      }
    }
    setIsRunningAll(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
            <span>Bộ Kiểm thử Bảo mật & Phân quyền Backend (8 Kịch bản)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Thực hiện các cuộc gọi API thực tế tới Backend Express để xác minh xác thực, RBAC, chống leo quyền và chặn truy cập chéo
          </p>
        </div>

        <button
          disabled={isRunningAll}
          onClick={handleRunAll}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors whitespace-nowrap"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>{isRunningAll ? 'Đang chạy toàn bộ...' : 'Chạy toàn bộ 8 bài test'}</span>
        </button>
      </div>

      {/* Tests Grid */}
      <div className="space-y-4">
        {testCases.map(test => {
          const res = testResults[test.id];

          return (
            <div
              key={test.id}
              className={`bg-white rounded-xl border p-4 shadow-xs transition-all ${
                res?.status === 'SUCCESS'
                  ? 'border-emerald-300 ring-1 ring-emerald-400/20'
                  : res?.status === 'FAILED'
                  ? 'border-rose-300 ring-1 ring-rose-400/20'
                  : res?.status === 'RUNNING'
                  ? 'border-blue-300 animate-pulse'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      TEST #{test.id}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      {test.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {test.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded">
                    Kỳ vọng: {test.expectedStatus}
                  </span>
                  <button
                    disabled={isRunningAll || res?.status === 'RUNNING'}
                    onClick={() => handleRunTest(test)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition-colors border border-slate-200"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Chạy test</span>
                  </button>
                </div>
              </div>

              {/* Result detail box if available */}
              {res && (
                <div className="mt-3 pt-2 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {res.status === 'SUCCESS' ? (
                        <span className="flex items-center gap-1 text-emerald-700 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>ĐẠT (PASSED)</span>
                        </span>
                      ) : res.status === 'FAILED' ? (
                        <span className="flex items-center gap-1 text-rose-700 font-bold">
                          <XCircle className="w-4 h-4 text-rose-600" />
                          <span>THẤT BẠI (FAILED)</span>
                        </span>
                      ) : (
                        <span className="text-blue-600 font-medium">Đang thực thi...</span>
                      )}
                      <span className="text-slate-700 font-medium">{res.message}</span>
                    </div>

                    {res.duration !== undefined && (
                      <span className="font-mono text-[11px] text-slate-400">
                        {res.duration}ms
                      </span>
                    )}
                  </div>

                  {res.details && (
                    <div className="bg-slate-900 text-slate-200 p-2.5 rounded-lg font-mono text-[11px] overflow-x-auto">
                      <div className="text-slate-400 mb-1 text-[10px]">Phản hồi máy chủ (Server Response):</div>
                      <pre>{JSON.stringify(res.details, null, 2)}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
