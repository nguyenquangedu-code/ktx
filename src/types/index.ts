export type Role = 'ADMIN' | 'STUDENT';

export type RoomType = 'STUDENT' | 'MANAGEMENT' | 'MAINTENANCE';
export type RoomGender = 'MALE' | 'FEMALE' | 'ALL';
export type RoomStatus = 'ACTIVE' | 'MAINTENANCE' | 'DISABLED';

export type BedStatus = 'OCCUPIED' | 'VACANT' | 'MAINTENANCE';

export interface Bed {
  id: string;
  roomId: string;
  bedNumber: string; // e.g., 'G01', 'G02'
  status: BedStatus;
  currentStudentId?: string;
  currentStudentName?: string;
  currentStudentCode?: string;
}

export interface Room {
  id: string;
  roomCode: string; // e.g. A101, B101, B-QL
  name: string;
  buildingId: string; // 'T1' (Tòa A) or 'T2' (Tòa B)
  floorNumber: number;
  type: RoomType; // 'STUDENT' vs 'MANAGEMENT' vs 'MAINTENANCE'
  gender: RoomGender;
  status: RoomStatus;
  totalApprovedBeds: number; // 0 for management room
  notes?: string;
  qrCode: string;
}

export interface Building {
  id: string;
  code: string;
  name: string;
  totalFloors: number;
  description: string;
  address: string;
}

export type StudentStatus = 'ACTIVE' | 'GRADUATED' | 'TEMPORARY_LEAVE' | 'EXPELLED';

export interface Student {
  id: string;
  studentCode: string; // Mã sinh viên, unique
  fullName: string;
  birthDate: string;
  gender: 'MALE' | 'FEMALE';
  phone: string;
  email: string;
  faculty: string; // Khoa / Chuyên ngành
  academicClass: string; // Lớp
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  status: StudentStatus;
  currentRoomId?: string;
  currentRoomCode?: string;
  currentBedId?: string;
  currentBedNumber?: string;
  checkInDate?: string;
  expectedCheckOutDate?: string;
  actualCheckOutDate?: string;
}

export interface ResidenceRecord {
  id: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  roomId: string;
  roomCode: string;
  bedId: string;
  bedNumber: string;
  startDate: string;
  endDate?: string;
  status: 'ACTIVE' | 'TERMINATED';
  note?: string;
}

export interface RoomTransferRecord {
  id: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  fromRoomId: string;
  fromRoomCode: string;
  fromBedId: string;
  fromBedNumber: string;
  toRoomId: string;
  toRoomCode: string;
  toBedId: string;
  toBedNumber: string;
  transferDate: string;
  reason: string;
  approvedBy: string;
  createdAt: string;
}

export interface ProfileChangeRequest {
  id: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  requestedFields: {
    phone?: string;
    email?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    emergencyContactRelation?: string;
  };
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminNote?: string;
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export type AssetCategory = 
  | 'FURNITURE'      // Giường, tủ, bàn, ghế
  | 'ELECTRONICS'    // Quạt trần, đèn led, điều hòa
  | 'SANITARY'       // Bình nóng lạnh, vòi sen, lavabo
  | 'SAFETY'         // Bình chữa cháy PCCC, báo khói
  | 'OTHER';

export interface RoomAssetBalance {
  roomId: string;
  bookQuantity: number;
  actualQuantity?: number;
}

export interface Asset {
  id: string;
  code: string;
  name: string;
  category: AssetCategory;
  categoryName: string;
  unit: string; // Cái, Bộ, Chiếc
  totalQuantity: number;
  goodQuantity: number;
  damagedQuantity: number;
  notes?: string;
  roomAllocations: Record<string, number>; // roomId -> quantity
  qrCode: string;
}

export interface AssetTransaction {
  id: string;
  assetId: string;
  assetName: string;
  type: 'IMPORT' | 'ALLOCATE' | 'TRANSFER' | 'RECALL' | 'DAMAGE_RECORD' | 'DISPOSAL' | 'STOCK_ADJUST';
  typeName: string;
  fromRoomCode?: string;
  toRoomCode?: string;
  quantity: number;
  reason: string;
  performedBy: string;
  timestamp: string;
}

export interface InventoryItem {
  assetId: string;
  assetName: string;
  bookQuantity: number;
  actualQuantity: number;
  diff: number; // actual - book
  condition: 'GOOD' | 'NEEDS_REPAIR' | 'BROKEN';
  note?: string;
}

export interface InventorySession {
  id: string;
  sessionCode: string;
  title: string;
  scope: 'ALL' | string; // 'ALL' or specific roomId
  scopeName: string;
  date: string;
  status: 'IN_PROGRESS' | 'COMPLETED';
  items: InventoryItem[];
  conductedBy: string;
  confirmedBy?: string;
  confirmedAt?: string;
  notes?: string;
}

export interface HandoverItem {
  name: string;
  quantity: number;
  condition: string;
  note?: string;
}

export interface HandoverRecord {
  id: string;
  code: string;
  type: 'CHECK_IN' | 'CHECK_OUT';
  typeName: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  roomId: string;
  roomCode: string;
  bedNumber: string;
  handoverBy: string;
  receiverName: string;
  date: string;
  items: HandoverItem[];
  status: 'CONFIRMED' | 'PENDING';
  notes?: string;
}

export type TicketStatus = 
  | 'NEW'                  // Mới tạo
  | 'RECEIVED'             // Đã tiếp nhận
  | 'ASSIGNED'             // Đã phân công
  | 'IN_PROGRESS'          // Đang sửa
  | 'AWAITING_ACCEPTANCE'  // Chờ nghiệm thu
  | 'COMPLETED'            // Hoàn tất
  | 'REJECTED'             // Từ chối
  | 'REOPENED';            // Mở lại

export type TicketPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface TicketTimeline {
  status: TicketStatus;
  statusLabel: string;
  timestamp: string;
  updatedBy: string;
  comment?: string;
}

export interface MaintenanceTicket {
  id: string;
  ticketCode: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  studentPhone: string;
  roomId: string;
  roomCode: string;
  bedNumber?: string;
  assetCategory: string;
  assetName: string;
  issueType: string;
  description: string;
  imageUrl?: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTechnician?: string;
  technicianPhone?: string;
  estimatedCompletion?: string;
  completedAt?: string;
  acceptanceConfirmedByAdmin?: boolean;
  acceptanceConfirmedByStudent?: boolean;
  history: TicketTimeline[];
  createdAt: string;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  category: 'CHUNG' | 'AN_NINH' | 'LỊCH_HOẠT_ĐỘNG' | 'BẢO_TRÌ';
  categoryLabel: string;
  content: string;
  publishDate: string;
  expiryDate: string;
  isPinned: boolean;
  author: string;
  targetAudience: 'ALL' | 'TOA_A' | 'TOA_B';
  readBy: string[]; // student ids who read it
  createdAt: string;
}

export interface FeedbackTicket {
  id: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  roomCode: string;
  title: string;
  category: 'VE_SINH' | 'AN_NINH' | 'CO_SO_VAT_CHAT' | 'NOI_QUY' | 'KHAC';
  categoryLabel: string;
  content: string;
  status: 'PENDING' | 'PROCESSING' | 'RESOLVED' | 'CLOSED';
  adminResponse?: string;
  respondedBy?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userName: string;
  userRole: Role;
  action: string;
  module: string;
  details: string;
  ipAddress: string;
}

export interface UserAccount {
  id: string;
  username: string; // Mã SV or admin handle
  fullName: string;
  role: Role;
  email: string;
  phone: string;
  status: 'ACTIVE' | 'LOCKED';
  lastLogin?: string;
}
