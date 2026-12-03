import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// -----------------------------------------------------------------------------
// SECURE PASSWORD HASHING UTILITY (Salted SHA-512 PBKDF2)
// -----------------------------------------------------------------------------
function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, actualSalt, 10000, 64, 'sha512').toString('hex');
  return { salt: actualSalt, hash };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(storedHash, 'hex'));
}

// -----------------------------------------------------------------------------
// BACKEND SECURE USER STORE (In-memory server authority)
// -----------------------------------------------------------------------------
interface ServerUser {
  id: string;
  username: string; // Admin handle or Student Code
  fullName: string;
  role: 'ADMIN' | 'STUDENT';
  email: string;
  phone: string;
  status: 'ACTIVE' | 'LOCKED';
  salt: string;
  passwordHash: string;
  lastLogin?: string;
  studentId?: string; // Associated student record ID
}

// Seed initial users with salted PBKDF2 hashes (No plaintext passwords stored)
const initialAdminHash = hashPassword('Admin@KTX2026!');
const initialStudent1Hash = hashPassword('Sv@2023001!');
const initialStudent2Hash = hashPassword('Sv@2023015!');
const initialLockedHash = hashPassword('Locked@2026!');
const initialTechHash = hashPassword('ThoDien@2026!');

const serverUsers: Map<string, ServerUser> = new Map([
  [
    'admin_ktx',
    {
      id: 'usr-admin-1',
      username: 'admin_ktx',
      fullName: 'Hồ Công Tuyến (Quản trị hệ thống)',
      role: 'ADMIN',
      email: 'bql.ktx@truong.edu.vn',
      phone: '0901234567',
      status: 'ACTIVE',
      salt: initialAdminHash.salt,
      passwordHash: initialAdminHash.hash
    }
  ],
  [
    'hieutd_dien',
    {
      id: 'usr-tech-1',
      username: 'hieutd_dien',
      fullName: 'Thân Đức Hiếu (Thợ điện)',
      role: 'ADMIN',
      email: 'hieutd.dien@ktx.edu.vn',
      phone: '0912987654',
      status: 'ACTIVE',
      salt: initialTechHash.salt,
      passwordHash: initialTechHash.hash
    }
  ],
  [
    'huongnv_dien',
    {
      id: 'usr-tech-2',
      username: 'huongnv_dien',
      fullName: 'Nguyễn Văn Hương (Thợ điện)',
      role: 'ADMIN',
      email: 'huongnv.dien@ktx.edu.vn',
      phone: '0903456789',
      status: 'ACTIVE',
      salt: initialTechHash.salt,
      passwordHash: initialTechHash.hash
    }
  ],
  [
    'SV2023001',
    {
      id: 'usr-student-SV2023001',
      username: 'SV2023001',
      fullName: 'Nguyễn Văn An',
      role: 'STUDENT',
      email: 'sv2023001@sinhvien.edu.vn',
      phone: '0981234567',
      status: 'ACTIVE',
      studentId: 'student-SV2023001',
      salt: initialStudent1Hash.salt,
      passwordHash: initialStudent1Hash.hash
    }
  ],
  [
    'SV2023015',
    {
      id: 'usr-student-SV2023015',
      username: 'SV2023015',
      fullName: 'Lê Thị Mai',
      role: 'STUDENT',
      email: 'sv2023015@sinhvien.edu.vn',
      phone: '0978901234',
      status: 'ACTIVE',
      studentId: 'student-SV2023015',
      salt: initialStudent2Hash.salt,
      passwordHash: initialStudent2Hash.hash
    }
  ],
  [
    'SV2023999',
    {
      id: 'usr-student-SV2023999',
      username: 'SV2023999',
      fullName: 'Trần Văn Khóa (Tài khoản vi phạm bị khóa)',
      role: 'STUDENT',
      email: 'sv2023999@sinhvien.edu.vn',
      phone: '0912000999',
      status: 'LOCKED', // Explicitly locked account
      studentId: 'student-SV2023999',
      salt: initialLockedHash.salt,
      passwordHash: initialLockedHash.hash
    }
  ]
]);

// -----------------------------------------------------------------------------
// SESSION STORE & RATE LIMITING
// -----------------------------------------------------------------------------
interface Session {
  token: string;
  userId: string;
  username: string;
  role: 'ADMIN' | 'STUDENT';
  fullName: string;
  studentId?: string;
  expiresAt: number;
}

const activeSessions: Map<string, Session> = new Map();

// Rate limiting: username/IP -> { attempts: number, lockUntil: number }
interface RateLimitRecord {
  attempts: number;
  lockUntil: number;
}
const loginAttempts: Map<string, RateLimitRecord> = new Map();

// Server-side audit log
interface ServerAuditLog {
  id: string;
  timestamp: string;
  username: string;
  role: string;
  action: string;
  ip: string;
  status: 'SUCCESS' | 'DENIED' | 'BLOCKED';
  details: string;
}
const serverAuditLogs: ServerAuditLog[] = [];

function recordServerAudit(
  username: string,
  role: string,
  action: string,
  ip: string,
  status: 'SUCCESS' | 'DENIED' | 'BLOCKED',
  details: string
) {
  serverAuditLogs.unshift({
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toLocaleString('vi-VN'),
    username,
    role,
    action,
    ip,
    status,
    details
  });
}

// -----------------------------------------------------------------------------
// AUTHENTICATION & AUTHORIZATION MIDDLEWARES
// -----------------------------------------------------------------------------
export interface AuthenticatedRequest extends Request {
  user?: Session;
}

export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'UNAUTHORIZED',
      message: 'Yêu cầu không được xác thực. Vui lòng đăng nhập để tiếp tục.'
    });
  }

  const session = activeSessions.get(token);
  if (!session) {
    return res.status(401).json({
      success: false,
      error: 'INVALID_TOKEN',
      message: 'Phiên đăng nhập không hợp lệ hoặc đã kết thúc.'
    });
  }

  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return res.status(401).json({
      success: false,
      error: 'SESSION_EXPIRED',
      message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
    });
  }

  req.user = session;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  authenticateToken(req, res, () => {
    if (!req.user || req.user.role !== 'ADMIN') {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      recordServerAudit(
        req.user?.username || 'ANONYMOUS',
        req.user?.role || 'UNKNOWN',
        'TRUY_CAP_TRAI_PHEP_ADMIN_API',
        clientIp,
        'DENIED',
        `Từ chối truy cập đường dẫn quản trị: ${req.method} ${req.originalUrl}`
      );

      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Truy cập bị từ chối: Chức năng này yêu cầu quyền Quản trị viên (ADMIN).'
      });
    }
    next();
  });
}

export function requireStudentOrOwner(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  authenticateToken(req, res, () => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Chưa xác thực.' });
    }

    // Admins have access to inspect
    if (req.user.role === 'ADMIN') {
      return next();
    }

    // If student, check if requested resource belongs to this student
    const requestedStudentId = req.params.studentId || req.query.studentId || req.body.studentId;
    const requestedStudentCode = req.params.studentCode || req.query.studentCode || req.body.studentCode;

    const matchesId = requestedStudentId && (requestedStudentId === req.user.studentId || requestedStudentId === req.user.username);
    const matchesCode = requestedStudentCode && requestedStudentCode === req.user.username;

    if (!requestedStudentId && !requestedStudentCode) {
      // General student endpoint without specific target ID
      return next();
    }

    if (!matchesId && !matchesCode) {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      recordServerAudit(
        req.user.username,
        req.user.role,
        'TRUY_CAP_CHEO_HO_SO_SINH_VIEN',
        clientIp,
        'BLOCKED',
        `Cố gắng truy cập trái phép hồ sơ của sinh viên khác: target=${requestedStudentId || requestedStudentCode}`
      );

      return res.status(403).json({
        success: false,
        error: 'CROSS_STUDENT_ACCESS_FORBIDDEN',
        message: 'Truy cập bị từ chối: Sinh viên không được phép xem hoặc chỉnh sửa dữ liệu của sinh viên khác.'
      });
    }

    next();
  });
}

// -----------------------------------------------------------------------------
// API ROUTES
// -----------------------------------------------------------------------------

// 1. POST /api/auth/login
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { username, password } = req.body;
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const rateLimitKey = `${clientIp}_${username}`;

  // Check rate limit
  const limit = loginAttempts.get(rateLimitKey);
  if (limit && limit.lockUntil > Date.now()) {
    const remainingSeconds = Math.ceil((limit.lockUntil - Date.now()) / 1000);
    recordServerAudit(
      username || 'UNKNOWN',
      'UNKNOWN',
      'DANG_NHAP_BI_CHAN_RATE_LIMIT',
      clientIp,
      'BLOCKED',
      `Tài khoản tạm khóa do sai quá 5 lần. Thử lại sau ${remainingSeconds}s`
    );

    return res.status(429).json({
      success: false,
      error: 'TOO_MANY_REQUESTS',
      message: `Tài khoản tạm thời bị khóa do đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ${remainingSeconds} giây.`
    });
  }

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      error: 'MISSING_CREDENTIALS',
      message: 'Vui lòng cung cấp đầy đủ tên đăng nhập / mã sinh viên và mật khẩu.'
    });
  }

  const user = serverUsers.get(username.trim());

  if (!user) {
    // Record failed attempt
    const currentAttempts = (limit?.attempts || 0) + 1;
    if (currentAttempts >= 5) {
      loginAttempts.set(rateLimitKey, { attempts: currentAttempts, lockUntil: Date.now() + 15 * 60 * 1000 });
    } else {
      loginAttempts.set(rateLimitKey, { attempts: currentAttempts, lockUntil: 0 });
    }

    recordServerAudit(
      username,
      'UNKNOWN',
      'DANG_NHAP_THAT_BAI',
      clientIp,
      'DENIED',
      'Sai tên đăng nhập hoặc mật khẩu'
    );

    return res.status(401).json({
      success: false,
      error: 'INVALID_CREDENTIALS',
      message: 'Tên đăng nhập hoặc mật khẩu không chính xác.'
    });
  }

  // Check if account is locked
  if (user.status === 'LOCKED') {
    recordServerAudit(
      username,
      user.role,
      'DANG_NHAP_TAI_KHOAN_BI_KHOA',
      clientIp,
      'BLOCKED',
      'Tài khoản đang bị khóa bởi Ban Quản lý'
    );

    return res.status(403).json({
      success: false,
      error: 'ACCOUNT_LOCKED',
      message: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Văn phòng Ban Quản lý ký túc xá để được hỗ trợ.'
    });
  }

  // Verify password with salted PBKDF2 hash
  const isMatch = verifyPassword(password, user.salt, user.passwordHash);
  if (!isMatch) {
    const currentAttempts = (limit?.attempts || 0) + 1;
    if (currentAttempts >= 5) {
      loginAttempts.set(rateLimitKey, { attempts: currentAttempts, lockUntil: Date.now() + 15 * 60 * 1000 });
    } else {
      loginAttempts.set(rateLimitKey, { attempts: currentAttempts, lockUntil: 0 });
    }

    recordServerAudit(
      username,
      user.role,
      'DANG_NHAP_SAI_MAT_KHAU',
      clientIp,
      'DENIED',
      `Nhập sai mật khẩu (Lần ${currentAttempts}/5)`
    );

    return res.status(401).json({
      success: false,
      error: 'INVALID_CREDENTIALS',
      message: `Tên đăng nhập hoặc mật khẩu không chính xác (Lần thử ${currentAttempts}/5).`
    });
  }

  // Reset rate limiting on success
  loginAttempts.delete(rateLimitKey);

  // Generate secure cryptographic session token
  const token = `ktx_sess_${crypto.randomBytes(32).toString('hex')}`;
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

  const session: Session = {
    token,
    userId: user.id,
    username: user.username,
    role: user.role,
    fullName: user.fullName,
    studentId: user.studentId,
    expiresAt
  };

  activeSessions.set(token, session);
  user.lastLogin = new Date().toLocaleString('vi-VN');

  recordServerAudit(
    username,
    user.role,
    'DANG_NHAP_THANH_CONG',
    clientIp,
    'SUCCESS',
    `Đăng nhập thành công với vai trò ${user.role}`
  );

  return res.json({
    success: true,
    token,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      email: user.email,
      phone: user.phone,
      status: user.status,
      studentId: user.studentId
    }
  });
});

// 2. POST /api/auth/logout
app.post('/api/auth/logout', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const token = req.headers['authorization']?.substring(7);
  if (token) {
    activeSessions.delete(token);
  }

  if (req.user) {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    recordServerAudit(
      req.user.username,
      req.user.role,
      'DANG_XUAT',
      clientIp,
      'SUCCESS',
      'Đăng xuất và hủy phiên làm việc an toàn'
    );
  }

  return res.json({
    success: true,
    message: 'Đăng xuất thành công. Phiên làm việc đã được kết thúc an toàn.'
  });
});

// 3. GET /api/auth/me
app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ success: false });
  const user = serverUsers.get(req.user.username);
  if (!user) return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });

  return res.json({
    success: true,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      email: user.email,
      phone: user.phone,
      status: user.status,
      studentId: user.studentId
    }
  });
});

// 4. POST /api/auth/change-password
app.post('/api/auth/change-password', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { oldPassword, newPassword } = req.body;
  if (!req.user) return res.status(401).json({ success: false });

  const user = serverUsers.get(req.user.username);
  if (!user) return res.status(404).json({ success: false });

  if (!oldPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp mật khẩu cũ và mới.' });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'Mật khẩu mới phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và ký tự đặc biệt.'
    });
  }

  // Verify old password
  if (!verifyPassword(oldPassword, user.salt, user.passwordHash)) {
    return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác.' });
  }

  // Hash new password
  const newHash = hashPassword(newPassword);
  user.salt = newHash.salt;
  user.passwordHash = newHash.hash;

  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  recordServerAudit(
    user.username,
    user.role,
    'DOI_MAT_KHAU',
    clientIp,
    'SUCCESS',
    'Người dùng tự đổi mật khẩu cá nhân'
  );

  return res.json({ success: true, message: 'Đổi mật khẩu thành công.' });
});

// -----------------------------------------------------------------------------
// PROTECTED ADMIN ENDPOINTS (Strictly verified on server)
// -----------------------------------------------------------------------------
app.get('/api/admin/system-stats', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  return res.json({
    success: true,
    data: {
      buildings: 2,
      studentRooms: 41,
      managementRooms: 1,
      officialCapacity: 304,
      stayingStudents: 279,
      vacantBeds: 25,
      activeSessionsCount: activeSessions.size
    }
  });
});

app.get('/api/admin/audit-logs', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  return res.json({
    success: true,
    logs: serverAuditLogs.slice(0, 50)
  });
});

// Test endpoint for privilege escalation protection: blocks any attempt to force role: 'ADMIN'
app.post('/api/admin/privilege-check', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { requestedRole } = req.body;
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

  if (requestedRole === 'ADMIN' && req.user?.role !== 'ADMIN') {
    recordServerAudit(
      req.user?.username || 'UNKNOWN',
      req.user?.role || 'STUDENT',
      'CHAN_LEO_QUYEN_ADMIN',
      clientIp,
      'BLOCKED',
      'Phát hiện yêu cầu giả mạo quyền ADMIN từ phía client'
    );

    return res.status(403).json({
      success: false,
      error: 'PRIVILEGE_ESCALATION_BLOCKED',
      message: 'Hệ thống đã chặn hành vi nâng quyền trái phép. Vai trò của bạn được kiểm soát độc quyền tại Backend.'
    });
  }

  return res.json({
    success: true,
    currentRole: req.user?.role
  });
});

// -----------------------------------------------------------------------------
// PROTECTED STUDENT ENDPOINTS (Cross-access & ownership verified)
// -----------------------------------------------------------------------------
app.get('/api/student/profile/:studentId', requireStudentOrOwner, (req: AuthenticatedRequest, res: Response) => {
  const { studentId } = req.params;

  return res.json({
    success: true,
    message: 'Truy xuất hồ sơ thành công',
    studentId,
    requestedBy: req.user?.username
  });
});

// -----------------------------------------------------------------------------
// VITE DEV SERVER INTEGRATION (Mounted in dev mode)
// -----------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
