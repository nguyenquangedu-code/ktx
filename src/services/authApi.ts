// Client service interacting with Express backend authentication and authorization APIs

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: 'ADMIN' | 'STUDENT';
  email: string;
  phone: string;
  status: 'ACTIVE' | 'LOCKED';
  studentId?: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: AuthUser;
  error?: string;
  message?: string;
}

const TOKEN_KEY = 'KTX_AUTH_TOKEN';
const USER_KEY = 'KTX_AUTH_USER';

export const authApi = {
  getToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  },

  setToken(token: string, user: AuthUser) {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  clearToken() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getStoredUser(): AuthUser | null {
    const raw = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  async login(username: string, password: string): Promise<LoginResponse> {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (res.ok && data.success && data.token && data.user) {
        this.setToken(data.token, data.user);
      }
      return data;
    } catch (err: any) {
      return {
        success: false,
        error: 'NETWORK_ERROR',
        message: 'Không thể kết nối đến máy chủ xác thực Backend.'
      };
    }
  },

  async logout(): Promise<boolean> {
    const token = this.getToken();
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        });
      } catch (e) {
        console.warn('Logout API failed:', e);
      }
    }
    this.clearToken();
    return true;
  },

  async getMe(): Promise<{ success: boolean; user?: AuthUser; message?: string }> {
    const token = this.getToken();
    if (!token) return { success: false, message: 'Chưa có phiên đăng nhập.' };

    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      return data;
    } catch {
      return { success: false, message: 'Lỗi mạng khi kiểm tra phiên làm việc.' };
    }
  },

  async changePassword(oldPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const token = this.getToken();
    if (!token) return { success: false, message: 'Chưa đăng nhập.' };

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ oldPassword, newPassword })
      });
      return await res.json();
    } catch {
      return { success: false, message: 'Lỗi mạng khi đổi mật khẩu.' };
    }
  },

  // Test API: Direct admin call
  async testAdminApiDirectly(tokenOverride?: string): Promise<{ status: number; data: any }> {
    const token = tokenOverride !== undefined ? tokenOverride : this.getToken();
    try {
      const res = await fetch('/api/admin/system-stats', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      return { status: res.status, data };
    } catch (e: any) {
      return { status: 0, data: { error: e.message } };
    }
  },

  // Test API: Cross-student profile access
  async testStudentProfileAccess(targetStudentId: string, tokenOverride?: string): Promise<{ status: number; data: any }> {
    const token = tokenOverride !== undefined ? tokenOverride : this.getToken();
    try {
      const res = await fetch(`/api/student/profile/${targetStudentId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      return { status: res.status, data };
    } catch (e: any) {
      return { status: 0, data: { error: e.message } };
    }
  },

  // Test API: Privilege escalation attempt
  async testPrivilegeEscalation(tokenOverride?: string): Promise<{ status: number; data: any }> {
    const token = tokenOverride !== undefined ? tokenOverride : this.getToken();
    try {
      const res = await fetch('/api/admin/privilege-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ requestedRole: 'ADMIN' })
      });
      const data = await res.json();
      return { status: res.status, data };
    } catch (e: any) {
      return { status: 0, data: { error: e.message } };
    }
  }
};
