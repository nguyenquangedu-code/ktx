import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Building,
  Room,
  Bed,
  Student,
  ResidenceRecord,
  RoomTransferRecord,
  ProfileChangeRequest,
  Asset,
  AssetTransaction,
  InventorySession,
  HandoverRecord,
  MaintenanceTicket,
  Announcement,
  FeedbackTicket,
  AuditLog,
  UserAccount,
  Role,
  TicketStatus
} from '../types';
import {
  initialBuildings,
  generateInitialRoomsAndBeds,
  generateInitialStudents,
  initialAssets,
  initialAssetTransactions,
  initialMaintenanceTickets,
  initialAnnouncements,
  initialFeedbackTickets,
  initialAuditLogs,
  initialInventorySessions,
  initialHandovers,
  initialProfileRequests,
  initialAccounts
} from '../data/mockData';
import { authApi, AuthUser } from '../services/authApi';

export type ActiveTab = 
  | 'dashboard'
  | 'buildings_rooms'
  | 'students'
  | 'room_transfer'
  | 'assets'
  | 'inventory_handover'
  | 'maintenance'
  | 'announcements'
  | 'feedback'
  | 'accounts_security'
  | 'reports'
  | 'roadmap'
  | 'student_portal'
  | 'security_tests'
  | 'access_denied';

const ADMIN_ONLY_TABS: ActiveTab[] = [
  'dashboard',
  'students',
  'room_transfer',
  'inventory_handover',
  'accounts_security',
  'reports'
];

interface DormContextType {
  // Authentication & Session (Backend Authority)
  isAuthenticated: boolean;
  currentUser: AuthUser | null;
  currentRole: Role | null;
  authLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message?: string; role?: Role }>;
  logout: () => Promise<void>;
  changePassword: (oldPass: string, newPass: string) => Promise<{ success: boolean; message: string }>;

  // Navigation & Access Control
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  deniedTabAttempt: ActiveTab | null;

  // Data
  buildings: Building[];
  rooms: Room[];
  beds: Bed[];
  students: Student[];
  residenceRecords: ResidenceRecord[];
  transferRecords: RoomTransferRecord[];
  profileRequests: ProfileChangeRequest[];
  assets: Asset[];
  assetTransactions: AssetTransaction[];
  inventorySessions: InventorySession[];
  handoverRecords: HandoverRecord[];
  maintenanceTickets: MaintenanceTicket[];
  announcements: Announcement[];
  feedbackTickets: FeedbackTicket[];
  auditLogs: AuditLog[];
  userAccounts: UserAccount[];

  // Dynamic Calculated Metrics (Adhering to Business Rules)
  metrics: {
    totalBuildings: number;
    totalStudentRooms: number;
    totalManagementRooms: number;
    maintenanceRoomsCount: number;
    officialCapacity: number;
    activeOccupants: number;
    vacantBeds: number;
    occupancyRate: number;
    pendingInventoryCount: number;
    newTicketsCount: number;
    inProgressTicketsCount: number;
    awaitingAcceptanceCount: number;
    pendingProfileRequestsCount: number;
  };

  // Actions
  transferStudent: (
    studentId: string,
    targetRoomId: string,
    targetBedId: string,
    reason: string
  ) => { success: boolean; message: string };

  updateRoomStatus: (roomId: string, status: Room['status'], notes?: string) => void;
  updateTicketStatus: (
    ticketId: string,
    newStatus: TicketStatus,
    comment: string,
    assignedTechnician?: string,
    technicianPhone?: string
  ) => void;
  createMaintenanceTicket: (data: {
    roomId: string;
    bedNumber?: string;
    assetCategory: string;
    assetName: string;
    issueType: string;
    description: string;
    priority: MaintenanceTicket['priority'];
  }) => MaintenanceTicket;

  createStudentProfileRequest: (
    studentId: string,
    requestedFields: ProfileChangeRequest['requestedFields'],
    reason: string
  ) => void;
  reviewProfileRequest: (requestId: string, approved: boolean, note?: string) => void;

  adjustAssetStock: (
    assetId: string,
    roomId: string,
    quantityDelta: number,
    reason: string,
    actionType: AssetTransaction['type']
  ) => void;

  createInventorySession: (data: {
    title: string;
    scope: string;
    scopeName: string;
    notes?: string;
  }) => void;
  submitInventoryLine: (sessionId: string, assetId: string, actualQty: number, condition: any, note?: string) => void;
  confirmInventorySession: (sessionId: string) => void;

  createAnnouncement: (data: Omit<Announcement, 'id' | 'createdAt' | 'readBy'>) => void;
  markAnnouncementAsRead: (announcementId: string, studentId: string) => void;

  createFeedback: (title: string, category: FeedbackTicket['category'], content: string) => void;
  respondFeedback: (feedbackId: string, response: string) => void;

  addStudent: (student: Omit<Student, 'id'>) => { success: boolean; message: string };
  updateStudent: (student: Student) => void;

  resetDemoData: () => void;
  addAuditLog: (action: string, module: string, details: string) => void;

  // Feedback Toast
  toastMessage: { text: string; type: 'success' | 'error' | 'info' } | null;
  setToastMessage: (msg: { text: string; type: 'success' | 'error' | 'info' } | null) => void;

  selectedRoomId: string | null;
  setSelectedRoomId: (id: string | null) => void;
}

const DormContext = createContext<DormContextType | undefined>(undefined);

const STORAGE_KEY = 'KTX_MANAGEMENT_APP_STATE_V2';

export const DormProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialized, setInitialized] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Authenticated User & Session State (Controlled by Backend Authority)
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTabInternal] = useState<ActiveTab>('dashboard');
  const [deniedTabAttempt, setDeniedTabAttempt] = useState<ActiveTab | null>(null);

  // Core Data
  const [userAccounts, setUserAccounts] = useState<UserAccount[]>(initialAccounts);
  const [buildings, setBuildings] = useState<Building[]>(initialBuildings);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [residenceRecords, setResidenceRecords] = useState<ResidenceRecord[]>([]);
  const [transferRecords, setTransferRecords] = useState<RoomTransferRecord[]>([]);
  const [profileRequests, setProfileRequests] = useState<ProfileChangeRequest[]>(initialProfileRequests);
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [assetTransactions, setAssetTransactions] = useState<AssetTransaction[]>(initialAssetTransactions);
  const [inventorySessions, setInventorySessions] = useState<InventorySession[]>(initialInventorySessions);
  const [handoverRecords, setHandoverRecords] = useState<HandoverRecord[]>(initialHandovers);
  const [maintenanceTickets, setMaintenanceTickets] = useState<MaintenanceTicket[]>(initialMaintenanceTickets);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [feedbackTickets, setFeedbackTickets] = useState<FeedbackTicket[]>(initialFeedbackTickets);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);

  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  // Auto clear toast after 4s
  useEffect(() => {
    if (toastMessage) {
      const t = setTimeout(() => setToastMessage(null), 4000);
      return () => clearTimeout(t);
    }
  }, [toastMessage]);

  // Check existing session on load from backend
  useEffect(() => {
    async function checkAuth() {
      setAuthLoading(true);
      const res = await authApi.getMe();
      if (res.success && res.user) {
        setCurrentUser(res.user);
        if (res.user.role === 'STUDENT') {
          setActiveTabInternal('student_portal');
        } else {
          setActiveTabInternal('dashboard');
        }
      } else {
        authApi.clearToken();
        setCurrentUser(null);
      }
      setAuthLoading(false);
    }
    checkAuth();
  }, []);

  // Load dataset from seed or LocalStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.rooms && parsed.beds && parsed.students) {
          setRooms(parsed.rooms);
          setBeds(parsed.beds);
          setStudents(parsed.students);
          setResidenceRecords(parsed.residenceRecords || []);
          setTransferRecords(parsed.transferRecords || []);
          setProfileRequests(parsed.profileRequests || initialProfileRequests);
          setAssets(parsed.assets || initialAssets);
          setAssetTransactions(parsed.assetTransactions || initialAssetTransactions);
          setInventorySessions(parsed.inventorySessions || initialInventorySessions);
          setHandoverRecords(parsed.handoverRecords || initialHandovers);
          setMaintenanceTickets(parsed.maintenanceTickets || initialMaintenanceTickets);
          setAnnouncements(parsed.announcements || initialAnnouncements);
          setFeedbackTickets(parsed.feedbackTickets || initialFeedbackTickets);
          setAuditLogs(parsed.auditLogs || initialAuditLogs);
          setInitialized(true);
          return;
        }
      }
    } catch (e) {
      console.warn('Could not parse storage, initializing defaults:', e);
    }

    const { rooms: genRooms, beds: genBeds } = generateInitialRoomsAndBeds();
    const { students: genStudents, residenceRecords: genRes } = generateInitialStudents(genRooms, genBeds);

    setRooms(genRooms);
    setBeds(genBeds);
    setStudents(genStudents);
    setResidenceRecords(genRes);
    setInitialized(true);
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (!initialized) return;
    try {
      const dataToSave = {
        rooms,
        beds,
        students,
        residenceRecords,
        transferRecords,
        profileRequests,
        assets,
        assetTransactions,
        inventorySessions,
        handoverRecords,
        maintenanceTickets,
        announcements,
        feedbackTickets,
        auditLogs
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }, [
    initialized,
    rooms,
    beds,
    students,
    residenceRecords,
    transferRecords,
    profileRequests,
    assets,
    assetTransactions,
    inventorySessions,
    handoverRecords,
    maintenanceTickets,
    announcements,
    feedbackTickets,
    auditLogs
  ]);

  // Authentication Handlers
  const login = async (username: string, password: string): Promise<{ success: boolean; message?: string; role?: Role }> => {
    const res = await authApi.login(username, password);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      if (res.user.role === 'STUDENT') {
        setActiveTabInternal('student_portal');
      } else {
        setActiveTabInternal('dashboard');
      }
      setToastMessage({
        text: `Đăng nhập thành công! Chào mừng ${res.user.fullName} (${res.user.role === 'ADMIN' ? 'Ban Quản trị' : 'Sinh viên'}).`,
        type: 'success'
      });
      return { success: true, role: res.user.role };
    }
    return {
      success: false,
      message: res.message || 'Tên đăng nhập hoặc mật khẩu không chính xác.'
    };
  };

  const logout = async () => {
    await authApi.logout();
    setCurrentUser(null);
    setActiveTabInternal('dashboard');
    setToastMessage({
      text: 'Đã đăng xuất an toàn khỏi hệ thống.',
      type: 'info'
    });
  };

  const changePassword = async (oldPass: string, newPass: string) => {
    const res = await authApi.changePassword(oldPass, newPass);
    if (res.success) {
      setToastMessage({ text: res.message, type: 'success' });
    } else {
      setToastMessage({ text: res.message, type: 'error' });
    }
    return res;
  };

  // Enforce Role-Based Navigation Guard
  const setActiveTab = (tab: ActiveTab) => {
    // If student attempts to access an admin-only tab
    if (currentUser?.role === 'STUDENT' && ADMIN_ONLY_TABS.includes(tab)) {
      setDeniedTabAttempt(tab);
      setActiveTabInternal('access_denied');
      return;
    }
    setDeniedTabAttempt(null);
    setActiveTabInternal(tab);
  };

  const addAuditLog = (action: string, module: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleString('vi-VN'),
      userName: currentUser ? currentUser.fullName : 'Hệ thống',
      userRole: currentUser ? currentUser.role : 'ADMIN',
      action,
      module,
      details,
      ipAddress: '192.168.1.102'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    const { rooms: genRooms, beds: genBeds } = generateInitialRoomsAndBeds();
    const { students: genStudents, residenceRecords: genRes } = generateInitialStudents(genRooms, genBeds);

    setRooms(genRooms);
    setBeds(genBeds);
    setStudents(genStudents);
    setResidenceRecords(genRes);
    setTransferRecords([]);
    setProfileRequests(initialProfileRequests);
    setAssets(initialAssets);
    setAssetTransactions(initialAssetTransactions);
    setInventorySessions(initialInventorySessions);
    setHandoverRecords(initialHandovers);
    setMaintenanceTickets(initialMaintenanceTickets);
    setAnnouncements(initialAnnouncements);
    setFeedbackTickets(initialFeedbackTickets);
    setAuditLogs([
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleString('vi-VN'),
        userName: currentUser ? currentUser.fullName : 'Admin',
        userRole: 'ADMIN',
        action: 'Khôi phục dữ liệu mẫu',
        module: 'Hệ thống',
        details: 'Khôi phục toàn bộ trạng thái tham chiếu 41 phòng SV, 1 phòng QL, 304 giường, 279 sinh viên',
        ipAddress: '192.168.1.102'
      },
      ...initialAuditLogs
    ]);

    setToastMessage({
      text: 'Đã khôi phục dữ liệu mẫu chuẩn (41 phòng SV, 304 giường, 279 sinh viên)!',
      type: 'success'
    });
  };

  // Metrics calculation
  const activeStudentRooms = rooms.filter(r => r.type === 'STUDENT' && r.status === 'ACTIVE');
  const activeRoomIdSet = new Set(activeStudentRooms.map(r => r.id));

  const totalBuildings = buildings.length;
  const totalStudentRooms = rooms.filter(r => r.type === 'STUDENT').length;
  const totalManagementRooms = rooms.filter(r => r.type === 'MANAGEMENT').length;
  const maintenanceRoomsCount = rooms.filter(r => r.status === 'MAINTENANCE').length;

  const officialCapacity = activeStudentRooms.reduce((sum, r) => sum + r.totalApprovedBeds, 0);
  const activeOccupants = residenceRecords.filter(r => r.status === 'ACTIVE').length;
  const vacantBeds = beds.filter(b => activeRoomIdSet.has(b.roomId) && b.status === 'VACANT').length;
  const occupancyRate = officialCapacity > 0 ? (activeOccupants / officialCapacity) * 100 : 0;

  const pendingInventoryCount = inventorySessions.filter(s => s.status === 'IN_PROGRESS').length;
  const newTicketsCount = maintenanceTickets.filter(t => t.status === 'NEW').length;
  const inProgressTicketsCount = maintenanceTickets.filter(t => t.status === 'IN_PROGRESS' || t.status === 'ASSIGNED').length;
  const awaitingAcceptanceCount = maintenanceTickets.filter(t => t.status === 'AWAITING_ACCEPTANCE').length;
  const pendingProfileRequestsCount = profileRequests.filter(r => r.status === 'PENDING').length;

  const metrics = {
    totalBuildings,
    totalStudentRooms,
    totalManagementRooms,
    maintenanceRoomsCount,
    officialCapacity,
    activeOccupants,
    vacantBeds,
    occupancyRate,
    pendingInventoryCount,
    newTicketsCount,
    inProgressTicketsCount,
    awaitingAcceptanceCount,
    pendingProfileRequestsCount
  };

  // Action methods with authorization check
  const transferStudent = (
    studentId: string,
    targetRoomId: string,
    targetBedId: string,
    reason: string
  ): { success: boolean; message: string } => {
    // Server authority check
    if (currentUser?.role !== 'ADMIN') {
      return { success: false, message: 'Từ chối: Sinh viên không có thẩm quyền thực hiện chuyển phòng!' };
    }

    const student = students.find(s => s.id === studentId);
    if (!student) return { success: false, message: 'Không tìm thấy hồ sơ sinh viên!' };

    const targetRoom = rooms.find(r => r.id === targetRoomId);
    if (!targetRoom) return { success: false, message: 'Phòng đích không tồn tại!' };

    if (targetRoom.type !== 'STUDENT') {
      return { success: false, message: 'Không thể chuyển sinh viên vào phòng quản lý hoặc phòng không dành cho sinh viên!' };
    }

    if (targetRoom.status !== 'ACTIVE') {
      return { success: false, message: `Phòng ${targetRoom.roomCode} đang ở trạng thái bảo trì hoặc tạm ngưng!` };
    }

    if (targetRoom.gender !== 'ALL' && targetRoom.gender !== student.gender) {
      return {
        success: false,
        message: `Phòng ${targetRoom.roomCode} dành cho sinh viên ${targetRoom.gender === 'MALE' ? 'Nam' : 'Nữ'}, không phù hợp với giới tính sinh viên!`
      };
    }

    const targetBed = beds.find(b => b.id === targetBedId);
    if (!targetBed) return { success: false, message: 'Giường đích không tồn tại!' };

    if (targetBed.status !== 'VACANT') {
      return { success: false, message: `Giường ${targetBed.bedNumber} tại phòng ${targetRoom.roomCode} hiện đã có người hoặc không sử dụng được!` };
    }

    const oldRoomId = student.currentRoomId;
    const oldBedId = student.currentBedId;
    const oldRoomCode = student.currentRoomCode || '';
    const oldBedNumber = student.currentBedNumber || '';

    if (oldRoomId === targetRoomId && oldBedId === targetBedId) {
      return { success: false, message: 'Sinh viên đang ở đúng phòng và giường này!' };
    }

    if (oldBedId) {
      setBeds(prev =>
        prev.map(b => (b.id === oldBedId ? { ...b, status: 'VACANT', currentStudentId: undefined, currentStudentName: undefined, currentStudentCode: undefined } : b))
      );
    }

    setBeds(prev =>
      prev.map(b =>
        b.id === targetBedId
          ? {
              ...b,
              status: 'OCCUPIED',
              currentStudentId: student.id,
              currentStudentName: student.fullName,
              currentStudentCode: student.studentCode
            }
          : b
      )
    );

    setStudents(prev =>
      prev.map(s =>
        s.id === studentId
          ? {
              ...s,
              currentRoomId: targetRoom.id,
              currentRoomCode: targetRoom.roomCode,
              currentBedId: targetBed.id,
              currentBedNumber: targetBed.bedNumber
            }
          : s
      )
    );

    const today = new Date().toISOString().split('T')[0];
    setResidenceRecords(prev =>
      prev.map(r =>
        r.studentId === studentId && r.status === 'ACTIVE'
          ? { ...r, status: 'TERMINATED', endDate: today, note: `Chuyển sang ${targetRoom.roomCode} (${targetBed.bedNumber})` }
          : r
      )
    );

    const newRes: ResidenceRecord = {
      id: `res-${student.id}-${targetRoom.roomCode}-${Date.now()}`,
      studentId: student.id,
      studentCode: student.studentCode,
      studentName: student.fullName,
      roomId: targetRoom.id,
      roomCode: targetRoom.roomCode,
      bedId: targetBed.id,
      bedNumber: targetBed.bedNumber,
      startDate: today,
      status: 'ACTIVE',
      note: `Chuyển đến từ ${oldRoomCode || 'Ngoài KTX'}. Lý do: ${reason}`
    };
    setResidenceRecords(prev => [newRes, ...prev]);

    const transferRecord: RoomTransferRecord = {
      id: `tr-${Date.now()}`,
      studentId: student.id,
      studentCode: student.studentCode,
      studentName: student.fullName,
      fromRoomId: oldRoomId || '',
      fromRoomCode: oldRoomCode || 'Chưa xếp',
      fromBedId: oldBedId || '',
      fromBedNumber: oldBedNumber || 'Chưa xếp',
      toRoomId: targetRoom.id,
      toRoomCode: targetRoom.roomCode,
      toBedId: targetBed.id,
      toBedNumber: targetBed.bedNumber,
      transferDate: today,
      reason,
      approvedBy: currentUser.fullName,
      createdAt: new Date().toLocaleString('vi-VN')
    };
    setTransferRecords(prev => [transferRecord, ...prev]);

    addAuditLog(
      'Duyệt chuyển phòng',
      'Quản lý Chuyển phòng',
      `Chuyển SV ${student.studentCode} (${student.fullName}) từ ${oldRoomCode || 'N/A'}-${oldBedNumber || 'N/A'} sang ${targetRoom.roomCode}-${targetBed.bedNumber}. Lý do: ${reason}`
    );

    setToastMessage({
      text: `Chuyển phòng thành công cho sinh viên ${student.fullName} sang ${targetRoom.roomCode} - Giường ${targetBed.bedNumber}!`,
      type: 'success'
    });

    return { success: true, message: 'Chuyển phòng thành công!' };
  };

  const updateRoomStatus = (roomId: string, status: Room['status'], notes?: string) => {
    if (currentUser?.role !== 'ADMIN') {
      setToastMessage({ text: 'Từ chối: Yêu cầu quyền Quản trị viên (ADMIN)!', type: 'error' });
      return;
    }
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;

    setRooms(prev =>
      prev.map(r => (r.id === roomId ? { ...r, status, notes: notes !== undefined ? notes : r.notes } : r))
    );

    if (status === 'MAINTENANCE') {
      setBeds(prev =>
        prev.map(b => (b.roomId === roomId && b.status === 'VACANT' ? { ...b, status: 'MAINTENANCE' } : b))
      );
    } else if (status === 'ACTIVE') {
      setBeds(prev =>
        prev.map(b => (b.roomId === roomId && b.status === 'MAINTENANCE' ? { ...b, status: 'VACANT' } : b))
      );
    }

    addAuditLog(
      'Cập nhật trạng thái phòng',
      'Quản lý Phòng',
      `Thay đổi trạng thái phòng ${room.roomCode} thành ${status}`
    );

    setToastMessage({ text: `Đã cập nhật trạng thái phòng ${room.roomCode}`, type: 'success' });
  };

  const updateTicketStatus = (
    ticketId: string,
    newStatus: TicketStatus,
    comment: string,
    assignedTechnician?: string,
    technicianPhone?: string
  ) => {
    const statusLabels: Record<TicketStatus, string> = {
      NEW: 'Mới tạo',
      RECEIVED: 'Đã tiếp nhận',
      ASSIGNED: 'Đã phân công',
      IN_PROGRESS: 'Đang sửa',
      AWAITING_ACCEPTANCE: 'Chờ nghiệm thu',
      COMPLETED: 'Hoàn tất',
      REJECTED: 'Từ chối',
      REOPENED: 'Mở lại'
    };

    setMaintenanceTickets(prev =>
      prev.map(ticket => {
        if (ticket.id !== ticketId) return ticket;

        const updatedHistory = [
          ...ticket.history,
          {
            status: newStatus,
            statusLabel: statusLabels[newStatus],
            timestamp: new Date().toLocaleString('vi-VN'),
            updatedBy: currentUser?.fullName || 'Người dùng',
            comment
          }
        ];

        return {
          ...ticket,
          status: newStatus,
          assignedTechnician: assignedTechnician || ticket.assignedTechnician,
          technicianPhone: technicianPhone || ticket.technicianPhone,
          completedAt: newStatus === 'COMPLETED' ? new Date().toLocaleString('vi-VN') : ticket.completedAt,
          acceptanceConfirmedByAdmin: currentUser?.role === 'ADMIN' ? true : ticket.acceptanceConfirmedByAdmin,
          acceptanceConfirmedByStudent: currentUser?.role === 'STUDENT' ? true : ticket.acceptanceConfirmedByStudent,
          history: updatedHistory,
          updatedAt: new Date().toLocaleString('vi-VN')
        };
      })
    );

    addAuditLog(
      'Cập nhật phiếu sửa chữa',
      'Báo hỏng & Sửa chữa',
      `Phiếu ${ticketId}: ${statusLabels[newStatus]}. Ghi chú: ${comment}`
    );

    setToastMessage({ text: `Cập nhật trạng thái phiếu: ${statusLabels[newStatus]}!`, type: 'success' });
  };

  const createMaintenanceTicket = (data: {
    roomId: string;
    bedNumber?: string;
    assetCategory: string;
    assetName: string;
    issueType: string;
    description: string;
    priority: MaintenanceTicket['priority'];
  }): MaintenanceTicket => {
    const room = rooms.find(r => r.id === data.roomId);
    const roomCode = room ? room.roomCode : 'KXD';
    const ticketCode = `SC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const newTicket: MaintenanceTicket = {
      id: `ticket-${Date.now()}`,
      ticketCode,
      studentId: currentUser?.id || 'std',
      studentName: currentUser?.fullName || 'Sinh viên',
      studentCode: currentUser?.username || 'SV',
      studentPhone: currentUser?.phone || '',
      roomId: data.roomId,
      roomCode,
      bedNumber: data.bedNumber,
      assetCategory: data.assetCategory,
      assetName: data.assetName,
      issueType: data.issueType,
      description: data.description,
      priority: data.priority,
      status: 'NEW',
      history: [
        {
          status: 'NEW',
          statusLabel: 'Mới tạo',
          timestamp: new Date().toLocaleString('vi-VN'),
          updatedBy: currentUser?.fullName || 'Sinh viên',
          comment: 'Gửi báo hỏng thiết bị'
        }
      ],
      createdAt: new Date().toLocaleString('vi-VN'),
      updatedAt: new Date().toLocaleString('vi-VN')
    };

    setMaintenanceTickets(prev => [newTicket, ...prev]);

    addAuditLog(
      'Tạo phiếu báo hỏng',
      'Báo hỏng & Sửa chữa',
      `Tạo phiếu ${ticketCode} phòng ${roomCode} (${data.assetName}): ${data.description}`
    );

    setToastMessage({
      text: `Đã gửi phiếu báo hỏng ${ticketCode} thành công!`,
      type: 'success'
    });

    return newTicket;
  };

  const createStudentProfileRequest = (
    studentId: string,
    requestedFields: ProfileChangeRequest['requestedFields'],
    reason: string
  ) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const newRequest: ProfileChangeRequest = {
      id: `req-${Date.now()}`,
      studentId,
      studentCode: student.studentCode,
      studentName: student.fullName,
      requestedFields,
      reason,
      status: 'PENDING',
      requestedAt: new Date().toLocaleString('vi-VN')
    };

    setProfileRequests(prev => [newRequest, ...prev]);

    addAuditLog(
      'Yêu cầu cập nhật hồ sơ',
      'Hồ sơ sinh viên',
      `Sinh viên ${student.studentCode} gửi yêu cầu cập nhật thông tin liên hệ. Lý do: ${reason}`
    );

    setToastMessage({
      text: 'Đã gửi yêu cầu cập nhật hồ sơ đến Ban Quản lý ký túc xá!',
      type: 'success'
    });
  };

  const reviewProfileRequest = (requestId: string, approved: boolean, note?: string) => {
    if (currentUser?.role !== 'ADMIN') {
      setToastMessage({ text: 'Từ chối: Yêu cầu quyền Quản trị viên (ADMIN)!', type: 'error' });
      return;
    }

    const req = profileRequests.find(r => r.id === requestId);
    if (!req) return;

    if (approved) {
      setStudents(prev =>
        prev.map(s => {
          if (s.id !== req.studentId) return s;
          return {
            ...s,
            phone: req.requestedFields.phone || s.phone,
            email: req.requestedFields.email || s.email,
            emergencyContact: {
              ...s.emergencyContact,
              name: req.requestedFields.emergencyContactName || s.emergencyContact.name,
              phone: req.requestedFields.emergencyContactPhone || s.emergencyContact.phone,
              relationship: req.requestedFields.emergencyContactRelation || s.emergencyContact.relationship
            }
          };
        })
      );
    }

    setProfileRequests(prev =>
      prev.map(r =>
        r.id === requestId
          ? {
              ...r,
              status: approved ? 'APPROVED' : 'REJECTED',
              adminNote: note,
              reviewedAt: new Date().toLocaleString('vi-VN'),
              reviewedBy: currentUser?.fullName
            }
          : r
      )
    );

    addAuditLog(
      approved ? 'Phê duyệt cập nhật hồ sơ' : 'Từ chối cập nhật hồ sơ',
      'Hồ sơ sinh viên',
      `${approved ? 'Đã duyệt' : 'Từ chối'} yêu cầu của SV ${req.studentCode}. Ghi chú: ${note || 'Không có'}`
    );

    setToastMessage({
      text: approved ? `Đã duyệt yêu cầu cập nhật của SV ${req.studentCode}` : `Đã từ chối yêu cầu của SV ${req.studentCode}`,
      type: approved ? 'success' : 'info'
    });
  };

  const adjustAssetStock = (
    assetId: string,
    roomId: string,
    quantityDelta: number,
    reason: string,
    actionType: AssetTransaction['type']
  ) => {
    if (currentUser?.role !== 'ADMIN') {
      setToastMessage({ text: 'Từ chối: Sinh viên không có quyền điều chỉnh tài sản!', type: 'error' });
      return;
    }
    const asset = assets.find(a => a.id === assetId);
    const room = rooms.find(r => r.id === roomId);
    if (!asset) return;

    const actionTypeLabels: Record<AssetTransaction['type'], string> = {
      IMPORT: 'Nhập kho',
      ALLOCATE: 'Cấp phát vào phòng',
      TRANSFER: 'Điều chuyển',
      RECALL: 'Thu hồi về kho',
      DAMAGE_RECORD: 'Ghi nhận hư hỏng',
      DISPOSAL: 'Thanh lý',
      STOCK_ADJUST: 'Điều chỉnh kiểm kê'
    };

    setAssets(prev =>
      prev.map(a => {
        if (a.id !== assetId) return a;
        const newGood = actionType === 'DAMAGE_RECORD' ? Math.max(0, a.goodQuantity - quantityDelta) : a.goodQuantity;
        const newDamaged = actionType === 'DAMAGE_RECORD' ? a.damagedQuantity + quantityDelta : a.damagedQuantity;

        return {
          ...a,
          goodQuantity: newGood,
          damagedQuantity: newDamaged
        };
      })
    );

    const newTx: AssetTransaction = {
      id: `tx-${Date.now()}`,
      assetId,
      assetName: asset.name,
      type: actionType,
      typeName: actionTypeLabels[actionType],
      fromRoomCode: room ? room.roomCode : undefined,
      quantity: Math.abs(quantityDelta),
      reason,
      performedBy: currentUser.fullName,
      timestamp: new Date().toLocaleString('vi-VN')
    };

    setAssetTransactions(prev => [newTx, ...prev]);

    addAuditLog(
      actionTypeLabels[actionType],
      'Quản lý Tài sản',
      `${actionTypeLabels[actionType]} ${Math.abs(quantityDelta)} ${asset.unit} ${asset.name} tại phòng ${room ? room.roomCode : 'Kho'}. Lý do: ${reason}`
    );

    setToastMessage({
      text: `Đã lưu nhật ký ${actionTypeLabels[actionType]} thành công!`,
      type: 'success'
    });
  };

  const createInventorySession = (data: {
    title: string;
    scope: string;
    scopeName: string;
    notes?: string;
  }) => {
    if (currentUser?.role !== 'ADMIN') {
      setToastMessage({ text: 'Từ chối: Yêu cầu quyền Quản trị viên (ADMIN)!', type: 'error' });
      return;
    }
    const sessionCode = `KK-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const newSession: InventorySession = {
      id: `inv-${Date.now()}`,
      sessionCode,
      title: data.title,
      scope: data.scope,
      scopeName: data.scopeName,
      date: new Date().toISOString().split('T')[0],
      status: 'IN_PROGRESS',
      conductedBy: currentUser.fullName,
      notes: data.notes,
      items: assets.map(a => ({
        assetId: a.id,
        assetName: a.name,
        bookQuantity: a.totalQuantity,
        actualQuantity: a.totalQuantity,
        diff: 0,
        condition: 'GOOD',
        note: 'Kiểm kê thực tế đối chiếu sổ sách'
      }))
    };

    setInventorySessions(prev => [newSession, ...prev]);

    addAuditLog(
      'Tạo đợt kiểm kê',
      'Kiểm kê & Bàn giao',
      `Khởi tạo đợt kiểm kê ${sessionCode}: ${data.title}`
    );

    setToastMessage({
      text: `Đã tạo đợt kiểm kê mới ${sessionCode}!`,
      type: 'success'
    });
  };

  const submitInventoryLine = (
    sessionId: string,
    assetId: string,
    actualQty: number,
    condition: any,
    note?: string
  ) => {
    setInventorySessions(prev =>
      prev.map(s => {
        if (s.id !== sessionId) return s;
        const updatedItems = s.items.map(item => {
          if (item.assetId !== assetId) return item;
          const diff = actualQty - item.bookQuantity;
          return {
            ...item,
            actualQuantity: actualQty,
            diff,
            condition,
            note: note || item.note
          };
        });
        return { ...s, items: updatedItems };
      })
    );
  };

  const confirmInventorySession = (sessionId: string) => {
    if (currentUser?.role !== 'ADMIN') {
      setToastMessage({ text: 'Từ chối: Yêu cầu quyền Quản trị viên (ADMIN)!', type: 'error' });
      return;
    }
    const session = inventorySessions.find(s => s.id === sessionId);
    if (!session) return;

    setInventorySessions(prev =>
      prev.map(s =>
        s.id === sessionId
          ? {
              ...s,
              status: 'COMPLETED',
              confirmedBy: currentUser.fullName,
              confirmedAt: new Date().toLocaleString('vi-VN')
            }
          : s
      )
    );

    addAuditLog(
      'Xác nhận kết quả kiểm kê',
      'Kiểm kê & Bàn giao',
      `Chốt biên bản kiểm kê ${session.sessionCode}`
    );

    setToastMessage({
      text: `Đã xác nhận và đóng đợt kiểm kê ${session.sessionCode}!`,
      type: 'success'
    });
  };

  const createAnnouncement = (data: Omit<Announcement, 'id' | 'createdAt' | 'readBy'>) => {
    if (currentUser?.role !== 'ADMIN') {
      setToastMessage({ text: 'Từ chối: Chỉ Admin mới có quyền phát thông báo!', type: 'error' });
      return;
    }
    const newAnn: Announcement = {
      ...data,
      id: `ann-${Date.now()}`,
      readBy: [],
      createdAt: new Date().toLocaleString('vi-VN')
    };

    setAnnouncements(prev => [newAnn, ...prev]);

    addAuditLog(
      'Đăng thông báo mới',
      'Thông báo & Tin tức',
      `Đăng thông báo: "${data.title}"`
    );

    setToastMessage({ text: 'Đã phát thông báo mới thành công!', type: 'success' });
  };

  const markAnnouncementAsRead = (announcementId: string, studentId: string) => {
    setAnnouncements(prev =>
      prev.map(a =>
        a.id === announcementId && !a.readBy.includes(studentId)
          ? { ...a, readBy: [...a.readBy, studentId] }
          : a
      )
    );
  };

  const createFeedback = (title: string, category: FeedbackTicket['category'], content: string) => {
    const categoryLabels: Record<FeedbackTicket['category'], string> = {
      VE_SINH: 'Vệ sinh & Môi trường',
      AN_NINH: 'An ninh & Trật tự',
      CO_SO_VAT_CHAT: 'Cơ sở vật chất',
      NOI_QUY: 'Nội quy lưu trú',
      KHAC: 'Khác'
    };

    const student = students.find(s => s.id === currentUser?.id || s.studentCode === currentUser?.username);

    const newFb: FeedbackTicket = {
      id: `fb-${Date.now()}`,
      studentId: currentUser?.id || 'std',
      studentName: currentUser?.fullName || 'Sinh viên',
      studentCode: currentUser?.username || 'SV',
      roomCode: student?.currentRoomCode || 'KXD',
      title,
      category,
      categoryLabel: categoryLabels[category],
      content,
      status: 'PENDING',
      createdAt: new Date().toLocaleString('vi-VN')
    };

    setFeedbackTickets(prev => [newFb, ...prev]);

    addAuditLog(
      'Gửi phản hồi / kiến nghị',
      'Phản hồi & Kiến nghị',
      `Sinh viên ${currentUser?.username} gửi kiến nghị: ${title}`
    );

    setToastMessage({
      text: 'Đã gửi phản hồi thành công! Ban Quản lý sẽ sớm trả lời.',
      type: 'success'
    });
  };

  const respondFeedback = (feedbackId: string, response: string) => {
    if (currentUser?.role !== 'ADMIN') {
      setToastMessage({ text: 'Từ chối: Yêu cầu quyền Quản trị viên (ADMIN)!', type: 'error' });
      return;
    }
    setFeedbackTickets(prev =>
      prev.map(fb =>
        fb.id === feedbackId
          ? {
              ...fb,
              adminResponse: response,
              respondedBy: currentUser.fullName,
              status: 'RESOLVED',
              resolvedAt: new Date().toLocaleString('vi-VN')
            }
          : fb
      )
    );

    addAuditLog(
      'Phản hồi kiến nghị sinh viên',
      'Phản hồi & Kiến nghị',
      `Xử lý và phản hồi kiến nghị ${feedbackId}`
    );

    setToastMessage({ text: 'Đã gửi phản hồi và cập nhật trạng thái kiến nghị!', type: 'success' });
  };

  const addStudent = (data: Omit<Student, 'id'>): { success: boolean; message: string } => {
    if (currentUser?.role !== 'ADMIN') {
      return { success: false, message: 'Từ chối: Yêu cầu quyền Quản trị viên (ADMIN)!' };
    }
    if (students.some(s => s.studentCode.trim().toLowerCase() === data.studentCode.trim().toLowerCase())) {
      return { success: false, message: `Mã sinh viên ${data.studentCode} đã tồn tại trong hệ thống!` };
    }

    const newId = `student-${data.studentCode}`;
    const newStudent: Student = { ...data, id: newId };

    if (data.currentBedId && data.currentRoomId) {
      const bed = beds.find(b => b.id === data.currentBedId);
      if (!bed || bed.status !== 'VACANT') {
        return { success: false, message: 'Giường được chọn đã có người hoặc không sẵn sàng!' };
      }

      setBeds(prev =>
        prev.map(b =>
          b.id === data.currentBedId
            ? {
                ...b,
                status: 'OCCUPIED',
                currentStudentId: newId,
                currentStudentName: data.fullName,
                currentStudentCode: data.studentCode
              }
            : b
        )
      );

      const newRes: ResidenceRecord = {
        id: `res-${newId}-${Date.now()}`,
        studentId: newId,
        studentCode: data.studentCode,
        studentName: data.fullName,
        roomId: data.currentRoomId,
        roomCode: data.currentRoomCode || '',
        bedId: data.currentBedId,
        bedNumber: data.currentBedNumber || '',
        startDate: data.checkInDate || new Date().toISOString().split('T')[0],
        status: 'ACTIVE',
        note: 'Tiếp nhận hồ sơ sinh viên mới'
      };
      setResidenceRecords(prev => [newRes, ...prev]);
    }

    setStudents(prev => [newStudent, ...prev]);

    addAuditLog(
      'Thêm hồ sơ sinh viên',
      'Hồ sơ sinh viên',
      `Tiếp nhận sinh viên mới: ${newStudent.studentCode} - ${newStudent.fullName}`
    );

    setToastMessage({
      text: `Đã tiếp nhận hồ sơ sinh viên ${newStudent.fullName} (${newStudent.studentCode})!`,
      type: 'success'
    });

    return { success: true, message: 'Thêm sinh viên thành công!' };
  };

  const updateStudent = (updated: Student) => {
    if (currentUser?.role !== 'ADMIN') {
      setToastMessage({ text: 'Từ chối: Yêu cầu quyền Quản trị viên (ADMIN)!', type: 'error' });
      return;
    }
    setStudents(prev => prev.map(s => (s.id === updated.id ? updated : s)));
    addAuditLog(
      'Cập nhật hồ sơ sinh viên',
      'Hồ sơ sinh viên',
      `Cập nhật thông tin sinh viên ${updated.studentCode} (${updated.fullName})`
    );
    setToastMessage({
      text: `Đã cập nhật thông tin sinh viên ${updated.fullName}!`,
      type: 'success'
    });
  };

  return (
    <DormContext.Provider
      value={{
        isAuthenticated: !!currentUser,
        currentUser,
        currentRole: currentUser ? currentUser.role : null,
        authLoading,
        login,
        logout,
        changePassword,
        activeTab,
        setActiveTab,
        deniedTabAttempt,
        buildings,
        rooms,
        beds,
        students,
        residenceRecords,
        transferRecords,
        profileRequests,
        assets,
        assetTransactions,
        inventorySessions,
        handoverRecords,
        maintenanceTickets,
        announcements,
        feedbackTickets,
        auditLogs,
        userAccounts,
        metrics,
        transferStudent,
        updateRoomStatus,
        updateTicketStatus,
        createMaintenanceTicket,
        createStudentProfileRequest,
        reviewProfileRequest,
        adjustAssetStock,
        createInventorySession,
        submitInventoryLine,
        confirmInventorySession,
        createAnnouncement,
        markAnnouncementAsRead,
        createFeedback,
        respondFeedback,
        addStudent,
        updateStudent,
        resetDemoData,
        addAuditLog,
        toastMessage,
        setToastMessage,
        selectedRoomId,
        setSelectedRoomId
      }}
    >
      {children}
    </DormContext.Provider>
  );
};

export const useDorm = (): DormContextType => {
  const ctx = useContext(DormContext);
  if (!ctx) {
    throw new Error('useDorm must be used within a DormProvider');
  }
  return ctx;
};
