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
  UserAccount
} from '../types';

export const initialBuildings: Building[] = [
  {
    id: 'T1',
    code: 'TOA-1',
    name: 'Tòa Nhà 1 (Khu A)',
    totalFloors: 3,
    description: 'Tòa nhà sinh viên Nam & Nữ gồm 18 phòng sinh viên tiêu chuẩn.',
    address: 'Khu nội trú số 1, Đại học KTX'
  },
  {
    id: 'T2',
    code: 'TOA-2',
    name: 'Tòa Nhà 2 (Khu B)',
    totalFloors: 3,
    description: 'Tòa nhà gồm 23 phòng sinh viên và 1 phòng Ban Quản lý ký túc xá riêng biệt.',
    address: 'Khu nội trú số 2, Đại học KTX'
  }
];

// Helper to construct exact 41 student rooms + 1 management room = 42 rooms
// Exactly 29 rooms with 8 beds + 12 rooms with 6 beds = 304 approved student beds
// Management room: 0 approved student beds
export function generateInitialRoomsAndBeds(): { rooms: Room[]; beds: Bed[] } {
  const rooms: Room[] = [];
  const beds: Bed[] = [];

  // Building 1 (T1): 18 student rooms (6 per floor: floors 1, 2, 3)
  // Let 12 rooms have 8 beds, 6 rooms have 6 beds (12*8 + 6*6 = 96 + 36 = 132 beds)
  for (let f = 1; f <= 3; f++) {
    for (let r = 1; r <= 6; r++) {
      const roomNumber = `${f}0${r}`;
      const roomCode = `A${roomNumber}`;
      const isSixBed = f === 1 && r <= 6; // Floor 1 has 6 beds each (6 rooms)
      const approvedBeds = isSixBed ? 6 : 8;
      const gender = f === 3 ? 'FEMALE' : 'MALE';

      const room: Room = {
        id: `room-A-${roomNumber}`,
        roomCode,
        name: `Phòng ${roomCode}`,
        buildingId: 'T1',
        floorNumber: f,
        type: 'STUDENT',
        gender,
        status: 'ACTIVE',
        totalApprovedBeds: approvedBeds,
        notes: `Phòng sinh viên ${gender === 'FEMALE' ? 'Nữ' : 'Nam'} tầng ${f}`,
        qrCode: `KTX-ROOM-${roomCode}`
      };
      rooms.push(room);

      for (let b = 1; b <= approvedBeds; b++) {
        const bedNum = `G${b < 10 ? '0' + b : b}`;
        beds.push({
          id: `bed-${roomCode}-${bedNum}`,
          roomId: room.id,
          bedNumber: bedNum,
          status: 'VACANT'
        });
      }
    }
  }

  // Building 2 (T2): 23 student rooms + 1 management room = 24 rooms
  // Floor 1: 1 Management Room (P.QL) + 7 student rooms = 8 rooms
  // Floor 2: 8 student rooms
  // Floor 3: 8 student rooms
  // Total student rooms in T2 = 7 + 8 + 8 = 23 rooms!
  // In T2: 17 rooms with 8 beds + 6 rooms with 6 beds (17*8 + 6*6 = 136 + 36 = 172 beds)
  // Total beds across T1 & T2 = 132 + 172 = 304 beds! Exactly 304!

  // Management Room on Floor 1 of T2
  rooms.push({
    id: 'room-B-QL',
    roomCode: 'B-QL',
    name: 'Văn phòng Ban Quản lý (Tòa 2)',
    buildingId: 'T2',
    floorNumber: 1,
    type: 'MANAGEMENT', // Important: Management Room
    gender: 'ALL',
    status: 'ACTIVE',
    totalApprovedBeds: 0, // DOES NOT COUNT TOWARDS DORM CAPACITY
    notes: 'Văn phòng trực quản lý ký túc xá, bảo vệ và tiếp nhận hồ sơ. Không tính vào sức chứa.',
    qrCode: 'KTX-ROOM-B-QL'
  });

  // Floor 1 student rooms (7 rooms: B101 - B107) -> let 6 rooms have 6 beds, 1 room has 8 beds
  for (let r = 1; r <= 7; r++) {
    const roomNumber = `10${r}`;
    const roomCode = `B${roomNumber}`;
    const approvedBeds = r <= 6 ? 6 : 8; // 6 rooms with 6 beds, 1 with 8 beds
    const room: Room = {
      id: `room-B-${roomNumber}`,
      roomCode,
      name: `Phòng ${roomCode}`,
      buildingId: 'T2',
      floorNumber: 1,
      type: 'STUDENT',
      gender: 'MALE',
      status: 'ACTIVE',
      totalApprovedBeds: approvedBeds,
      notes: 'Phòng sinh viên Nam tầng 1 tòa B',
      qrCode: `KTX-ROOM-${roomCode}`
    };
    rooms.push(room);

    for (let b = 1; b <= approvedBeds; b++) {
      const bedNum = `G${b < 10 ? '0' + b : b}`;
      beds.push({
        id: `bed-${roomCode}-${bedNum}`,
        roomId: room.id,
        bedNumber: bedNum,
        status: 'VACANT'
      });
    }
  }

  // Floor 2 student rooms (8 rooms: B201 - B208) -> all 8 beds each (8 * 8 = 64 beds)
  for (let r = 1; r <= 8; r++) {
    const roomNumber = `20${r}`;
    const roomCode = `B${roomNumber}`;
    const approvedBeds = 8;
    const room: Room = {
      id: `room-B-${roomNumber}`,
      roomCode,
      name: `Phòng ${roomCode}`,
      buildingId: 'T2',
      floorNumber: 2,
      type: 'STUDENT',
      gender: 'FEMALE',
      status: 'ACTIVE',
      totalApprovedBeds: approvedBeds,
      notes: 'Phòng sinh viên Nữ tầng 2 tòa B',
      qrCode: `KTX-ROOM-${roomCode}`
    };
    rooms.push(room);

    for (let b = 1; b <= approvedBeds; b++) {
      const bedNum = `G${b < 10 ? '0' + b : b}`;
      beds.push({
        id: `bed-${roomCode}-${bedNum}`,
        roomId: room.id,
        bedNumber: bedNum,
        status: 'VACANT'
      });
    }
  }

  // Floor 3 student rooms (8 rooms: B301 - B308) -> all 8 beds each (8 * 8 = 64 beds)
  for (let r = 1; r <= 8; r++) {
    const roomNumber = `30${r}`;
    const roomCode = `B${roomNumber}`;
    // Make room B308 under maintenance to demonstrate status filter and maintenance handling!
    const isMaintenance = r === 8;
    const approvedBeds = 8;
    const room: Room = {
      id: `room-B-${roomNumber}`,
      roomCode,
      name: `Phòng ${roomCode}`,
      buildingId: 'T2',
      floorNumber: 3,
      type: isMaintenance ? 'MAINTENANCE' : 'STUDENT',
      gender: 'FEMALE',
      status: isMaintenance ? 'MAINTENANCE' : 'ACTIVE',
      totalApprovedBeds: approvedBeds,
      notes: isMaintenance ? 'Đang nâng cấp sơn chống thấm & thay thế thiết bị vệ sinh' : 'Phòng sinh viên Nữ tầng 3 tòa B',
      qrCode: `KTX-ROOM-${roomCode}`
    };
    rooms.push(room);

    for (let b = 1; b <= approvedBeds; b++) {
      const bedNum = `G${b < 10 ? '0' + b : b}`;
      beds.push({
        id: `bed-${roomCode}-${bedNum}`,
        roomId: room.id,
        bedNumber: bedNum,
        status: isMaintenance ? 'MAINTENANCE' : 'VACANT'
      });
    }
  }

  return { rooms, beds };
}

// Generate exactly 279 active students residing in the beds
const firstNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đỗ', 'Bùi', 'Đặng', 'Ngô'];
const middleNames = ['Văn', 'Thị', 'Đức', 'Quang', 'Minh', 'Thanh', 'Hải', 'Thùy', 'Phương', 'Hoài'];
const lastNames = ['An', 'Bình', 'Cường', 'Dũng', 'Hương', 'Khoa', 'Linh', 'Mai', 'Nam', 'Phúc', 'Tâm', 'Trang', 'Tuấn', 'Việt', 'Yến'];
const faculties = [
  'Công nghệ thông tin',
  'Kỹ thuật phần mềm',
  'Khoa học máy tính',
  'Kinh tế & Quản trị',
  'Cơ điện tử',
  'Điện - Điện tử',
  'Ngôn ngữ Anh',
  'Kiến trúc & Xây dựng'
];

export function generateInitialStudents(rooms: Room[], beds: Bed[]): {
  students: Student[];
  residenceRecords: ResidenceRecord[];
} {
  const students: Student[] = [];
  const residenceRecords: ResidenceRecord[] = [];

  // Filter available student beds in active student rooms
  const activeStudentRooms = rooms.filter(r => r.type === 'STUDENT' && r.status === 'ACTIVE');
  const activeRoomIds = new Set(activeStudentRooms.map(r => r.id));
  const availableBeds = beds.filter(b => activeRoomIds.has(b.roomId) && b.status === 'VACANT');

  // We assign exactly 279 students to the first 279 available beds
  const TARGET_STUDENTS = 279;
  const numToAssign = Math.min(TARGET_STUDENTS, availableBeds.length);

  for (let i = 0; i < numToAssign; i++) {
    const bed = availableBeds[i];
    const room = rooms.find(r => r.id === bed.roomId)!;
    const isFemale = room.gender === 'FEMALE';
    const fIdx = (i * 3) % firstNames.length;
    const mIdx = isFemale ? 1 : ((i * 2 + 1) % middleNames.length);
    const lIdx = (i * 7 + 2) % lastNames.length;
    const fullName = `${firstNames[fIdx]} ${middleNames[mIdx]} ${lastNames[lIdx]}`;

    const studentCode = `SV${2023000 + i + 1}`;
    const studentId = `student-${studentCode}`;
    const birthYear = 2003 + (i % 4);
    const birthMonth = (i % 12) + 1;
    const birthDay = (i % 28) + 1;
    const birthDate = `${birthYear}-${birthMonth < 10 ? '0' + birthMonth : birthMonth}-${birthDay < 10 ? '0' + birthDay : birthDay}`;
    const phone = `09${(80000000 + (i * 739) % 19999999).toString().slice(0, 8)}`;
    const email = `${studentCode.toLowerCase()}@sinhvien.edu.vn`;
    const faculty = faculties[i % faculties.length];
    const academicClass = `K${21 + (i % 4)}-${faculty.slice(0, 2).toUpperCase()}`;

    const student: Student = {
      id: studentId,
      studentCode,
      fullName,
      birthDate,
      gender: isFemale ? 'FEMALE' : 'MALE',
      phone,
      email,
      faculty,
      academicClass,
      emergencyContact: {
        name: `${firstNames[fIdx]} Văn Phụ Huynh`,
        phone: `09${(70000000 + (i * 611) % 19999999).toString().slice(0, 8)}`,
        relationship: 'Bố'
      },
      status: 'ACTIVE',
      currentRoomId: room.id,
      currentRoomCode: room.roomCode,
      currentBedId: bed.id,
      currentBedNumber: bed.bedNumber,
      checkInDate: '2025-09-05',
      expectedCheckOutDate: '2026-06-30'
    };

    students.push(student);

    // Update bed reference
    bed.status = 'OCCUPIED';
    bed.currentStudentId = student.id;
    bed.currentStudentName = student.fullName;
    bed.currentStudentCode = student.studentCode;

    // Residence record
    residenceRecords.push({
      id: `res-${student.id}-${room.roomCode}`,
      studentId: student.id,
      studentCode: student.studentCode,
      studentName: student.fullName,
      roomId: room.id,
      roomCode: room.roomCode,
      bedId: bed.id,
      bedNumber: bed.bedNumber,
      startDate: '2025-09-05',
      status: 'ACTIVE',
      note: 'Nhập học kỳ 1 năm học 2025-2026'
    });
  }

  return { students, residenceRecords };
}

// Initial Mock Assets matching KTX inventory
export const initialAssets: Asset[] = [
  {
    id: 'ast-001',
    code: 'TS-GIUONG-2T',
    name: 'Giường tầng sắt 1m x 2m sơn tĩnh điện',
    category: 'FURNITURE',
    categoryName: 'Nội thất phòng',
    unit: 'Chiếc',
    totalQuantity: 152, // 152 giường 2 tầng phục vụ 304 chỗ
    goodQuantity: 148,
    damagedQuantity: 4,
    notes: 'Khung thép hộp chịu lực, kèm giát giường gỗ công nghiệp',
    roomAllocations: {},
    qrCode: 'KTX-ASSET-GIUONG-2T'
  },
  {
    id: 'ast-002',
    code: 'TS-BAN-HOC',
    name: 'Bàn học cá nhân có giá sách gắn tường',
    category: 'FURNITURE',
    categoryName: 'Nội thất phòng',
    unit: 'Bộ',
    totalQuantity: 304,
    goodQuantity: 295,
    damagedQuantity: 9,
    notes: 'Gỗ MFC chống ẩm, gắn kèm hộc đựng tài liệu',
    roomAllocations: {},
    qrCode: 'KTX-ASSET-BAN-HOC'
  },
  {
    id: 'ast-003',
    code: 'TS-TU-DO',
    name: 'Tủ sắt để đồ cá nhân 8 ngăn có khóa',
    category: 'FURNITURE',
    categoryName: 'Nội thất phòng',
    unit: 'Tủ',
    totalQuantity: 41,
    goodQuantity: 39,
    damagedQuantity: 2,
    notes: 'Mỗi phòng sinh viên được trang bị 1 tủ locker nhiều ngăn',
    roomAllocations: {},
    qrCode: 'KTX-ASSET-TU-DO'
  },
  {
    id: 'ast-004',
    code: 'TS-QUAT-TRAN',
    name: 'Quạt trần 3 cánh Vinawind 1400mm',
    category: 'ELECTRONICS',
    categoryName: 'Thiết bị điện',
    unit: 'Chiếc',
    totalQuantity: 82, // 2 quạt mỗi phòng
    goodQuantity: 76,
    damagedQuantity: 6,
    notes: 'Công suất 75W, hộp số gắn tường',
    roomAllocations: {},
    qrCode: 'KTX-ASSET-QUAT-TRAN'
  },
  {
    id: 'ast-005',
    code: 'TS-BINH-NL',
    name: 'Bình nước nóng Ariston 30L chống giật',
    category: 'SANITARY',
    categoryName: 'Thiết bị vệ sinh',
    unit: 'Bình',
    totalQuantity: 42,
    goodQuantity: 38,
    damagedQuantity: 4,
    notes: 'Hệ thống an toàn ELCB tích hợp',
    roomAllocations: {},
    qrCode: 'KTX-ASSET-BINH-NL'
  },
  {
    id: 'ast-006',
    code: 'TS-PCCC-BOTT',
    name: 'Bình chữa cháy bột ABC MFZ4 4kg',
    category: 'SAFETY',
    categoryName: 'An toàn & PCCC',
    unit: 'Bình',
    totalQuantity: 48,
    goodQuantity: 48,
    damagedQuantity: 0,
    notes: 'Bố trí tại hành lang các tầng và phòng kỹ thuật',
    roomAllocations: {},
    qrCode: 'KTX-ASSET-PCCC-MFZ4'
  }
];

export const initialAssetTransactions: AssetTransaction[] = [
  {
    id: 'tx-001',
    assetId: 'ast-004',
    assetName: 'Quạt trần 3 cánh Vinawind 1400mm',
    type: 'DAMAGE_RECORD',
    typeName: 'Ghi nhận hư hỏng',
    fromRoomCode: 'A203',
    quantity: 1,
    reason: 'Rơ đạn bạc đạn, kêu to và quay chậm sau mùa hè',
    performedBy: 'Hồ Công Tuyến (QL KTX)',
    timestamp: '2026-10-10 09:30'
  },
  {
    id: 'tx-002',
    assetId: 'ast-002',
    assetName: 'Bàn học cá nhân có giá sách gắn tường',
    type: 'STOCK_ADJUST',
    typeName: 'Điều chỉnh kiểm kê',
    fromRoomCode: 'B104',
    quantity: 1,
    reason: 'Phát hiện bung ốc bản lề ngăn kéo sau đợt kiểm tra tầng 1',
    performedBy: 'Cán bộ Nguyễn Hải Nam',
    timestamp: '2026-10-11 14:15'
  },
  {
    id: 'tx-003',
    assetId: 'ast-005',
    assetName: 'Bình nước nóng Ariston 30L chống giật',
    type: 'RECALL',
    typeName: 'Thu hồi sửa chữa',
    fromRoomCode: 'B308',
    quantity: 1,
    reason: 'Bảo trì tòa nhà định kỳ phòng B308',
    performedBy: 'Hồ Công Tuyến (QL KTX)',
    timestamp: '2026-10-12 11:00'
  }
];

export const initialMaintenanceTickets: MaintenanceTicket[] = [
  {
    id: 'ticket-001',
    ticketCode: 'SC-2026-001',
    studentId: 'student-SV2023001',
    studentName: 'Nguyễn Văn An',
    studentCode: 'SV2023001',
    studentPhone: '0981234567',
    roomId: 'room-A-101',
    roomCode: 'A101',
    bedNumber: 'G01',
    assetCategory: 'Thiết bị điện',
    assetName: 'Quạt trần số 1',
    issueType: 'Kêu to bất thường',
    description: 'Quạt trần gần cửa sổ phát tiếng rít ken két khi bật số 2 và số 3, rung lắc nhẹ.',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    assignedTechnician: 'Thân Đức Hiếu (Thợ điện)',
    technicianPhone: '0912987654',
    estimatedCompletion: '2026-10-14',
    history: [
      {
        status: 'NEW',
        statusLabel: 'Mới tạo',
        timestamp: '2026-10-12 08:15',
        updatedBy: 'Sinh viên Nguyễn Văn An',
        comment: 'Gửi yêu cầu kiểm tra quạt trần'
      },
      {
        status: 'RECEIVED',
        statusLabel: 'Đã tiếp nhận',
        timestamp: '2026-10-12 09:00',
        updatedBy: 'Hồ Công Tuyến (Quản trị hệ thống)',
        comment: 'Xác nhận thông tin từ phòng A101'
      },
      {
        status: 'ASSIGNED',
        statusLabel: 'Đã phân công',
        timestamp: '2026-10-12 10:30',
        updatedBy: 'Hồ Công Tuyến (Quản trị hệ thống)',
        comment: 'Phân công thợ điện Thân Đức Hiếu kiểm tra và xử lý'
      },
      {
        status: 'IN_PROGRESS',
        statusLabel: 'Đang sửa',
        timestamp: '2026-10-13 14:00',
        updatedBy: 'Thợ điện Thân Đức Hiếu',
        comment: 'Đã tháo chụp tra dầu mỡ, thay bạc đạn quạt và thử điện an toàn'
      }
    ],
    createdAt: '2026-10-12 08:15',
    updatedAt: '2026-10-13 14:00'
  },
  {
    id: 'ticket-002',
    ticketCode: 'SC-2026-002',
    studentId: 'student-SV2023015',
    studentName: 'Lê Thị Mai',
    studentCode: 'SV2023015',
    studentPhone: '0978901234',
    roomId: 'room-B-201',
    roomCode: 'B201',
    bedNumber: 'G02',
    assetCategory: 'Thiết bị vệ sinh',
    assetName: 'Vòi sen tắm & Bình nước nóng',
    issueType: 'Rò rỉ nước',
    description: 'Khớp nối vòi sen bị nứt ren dẫn đến rò nước liên tục xuống sàn nhà tắm.',
    priority: 'NORMAL',
    status: 'AWAITING_ACCEPTANCE',
    assignedTechnician: 'Nguyễn Văn Hương (Thợ điện)',
    technicianPhone: '0903456789',
    estimatedCompletion: '2026-10-13',
    completedAt: '2026-10-13 16:30',
    acceptanceConfirmedByAdmin: false,
    acceptanceConfirmedByStudent: false,
    history: [
      {
        status: 'NEW',
        statusLabel: 'Mới tạo',
        timestamp: '2026-10-11 19:20',
        updatedBy: 'Sinh viên Lê Thị Mai',
        comment: 'Báo vòi sen rò rỉ'
      },
      {
        status: 'ASSIGNED',
        statusLabel: 'Đã phân công',
        timestamp: '2026-10-12 08:00',
        updatedBy: 'Hồ Công Tuyến (Quản trị hệ thống)',
        comment: 'Phân công thợ điện Nguyễn Văn Hương thay dây sen mới và kiểm tra an toàn bình nóng lạnh'
      },
      {
        status: 'AWAITING_ACCEPTANCE',
        statusLabel: 'Chờ nghiệm thu',
        timestamp: '2026-10-13 16:30',
        updatedBy: 'Thợ điện Nguyễn Văn Hương',
        comment: 'Đã thay dây sen Inox 304 mới, áp lực nước tốt, kiểm tra rơ le chống giật an toàn. Đề nghị kiểm tra nghiệm thu.'
      }
    ],
    createdAt: '2026-10-11 19:20',
    updatedAt: '2026-10-13 16:30'
  },
  {
    id: 'ticket-003',
    ticketCode: 'SC-2026-003',
    studentId: 'student-SV2023050',
    studentName: 'Hoàng Minh Khoa',
    studentCode: 'SV2023050',
    studentPhone: '0912345678',
    roomId: 'room-A-204',
    roomCode: 'A204',
    bedNumber: 'G05',
    assetCategory: 'Nội thất phòng',
    assetName: 'Khóa cửa phòng',
    issueType: 'Kẹt ổ khóa',
    description: 'Chìa cắm vào khó xoay, tay gạt khóa bị rơ lỏng.',
    priority: 'HIGH',
    status: 'NEW',
    history: [
      {
        status: 'NEW',
        statusLabel: 'Mới tạo',
        timestamp: '2026-10-13 17:45',
        updatedBy: 'Sinh viên Hoàng Minh Khoa',
        comment: 'Yêu cầu sửa khóa cửa phòng khẩn'
      }
    ],
    createdAt: '2026-10-13 17:45',
    updatedAt: '2026-10-13 17:45'
  }
];

export const initialAnnouncements: Announcement[] = [
  {
    id: 'ann-001',
    title: 'Thông báo về việc kiểm tra an toàn PCCC & vệ sinh phòng ở định kỳ',
    category: 'AN_NINH',
    categoryLabel: 'An ninh - PCCC',
    content: 'Ban Quản lý KTX sẽ tiến hành kiểm tra công tác an toàn phòng cháy chữa cháy, hệ thống dây dẫn điện và vệ sinh phòng ở tại Tòa 1 và Tòa 2 từ ngày 18/10 đến ngày 20/10/2026. Đề nghị các phòng chủ động dọn dẹp và cử đại diện ở phòng.',
    publishDate: '2026-10-10',
    expiryDate: '2026-10-25',
    isPinned: true,
    author: 'Hồ Công Tuyến (Quản trị hệ thống)',
    targetAudience: 'ALL',
    readBy: ['student-SV2023001'],
    createdAt: '2026-10-10 08:00'
  },
  {
    id: 'ann-002',
    title: 'Lịch bảo dưỡng hệ thống bình nước nóng tòa B tuần 3 tháng 10',
    category: 'BẢO_TRÌ',
    categoryLabel: 'Bảo trì hạ tầng',
    content: 'Đội kỹ thuật sẽ súc rửa bình bảo ôn và kiểm tra thanh rơ le chống giật của các phòng tầng 2 và tầng 3 tòa B trong khung giờ 08:30 - 11:30 các ngày thứ Năm và thứ Sáu tuần tới. Nước nóng có thể tạm ngắt cục bộ.',
    publishDate: '2026-10-12',
    expiryDate: '2026-10-22',
    isPinned: false,
    author: 'Bộ phận Kỹ thuật KTX',
    targetAudience: 'TOA_B',
    readBy: [],
    createdAt: '2026-10-12 10:00'
  },
  {
    id: 'ann-003',
    title: 'Quy định giờ giới nghiêm và tiếp khách nội trú năm học mới',
    category: 'NOI_QUY' as any,
    categoryLabel: 'Nội quy lưu trú',
    content: 'Nhắc nhở toàn thể sinh viên: Cổng KTX đóng lúc 23:00 mỗi ngày. Khách bên ngoài chỉ được tiếp tại sảnh sinh hoạt chung tầng 1 từ 08:00 đến 21:00, nghiêm cấm dẫn người lạ vào phòng ở mà không đăng ký với BQL.',
    publishDate: '2026-10-01',
    expiryDate: '2026-12-31',
    isPinned: true,
    author: 'Ban Quản lý KTX',
    targetAudience: 'ALL',
    readBy: ['student-SV2023001', 'student-SV2023015'],
    createdAt: '2026-10-01 07:30'
  }
];

export const initialFeedbackTickets: FeedbackTicket[] = [
  {
    id: 'fb-001',
    studentId: 'student-SV2023001',
    studentName: 'Nguyễn Văn An',
    studentCode: 'SV2023001',
    roomCode: 'A101',
    title: 'Đề xuất tăng cường thêm thùng phân loại rác tại đầu hành lang tầng 1',
    category: 'VE_SINH',
    categoryLabel: 'Vệ sinh & Môi trường',
    content: 'Hiện nay thùng rác chung tại hành lang tầng 1 Tòa A thường xuyên đầy vào buổi tối sau giờ ăn. Kiến nghị bổ sung thùng rác tái chế riêng.',
    status: 'PROCESSING',
    adminResponse: 'BQL đã ghi nhận và đã liên hệ đội vệ sinh bổ sung thêm 2 thùng rác 60L tại góc sảnh cầu thang.',
    respondedBy: 'Hồ Công Tuyến',
    createdAt: '2026-10-09 20:15'
  },
  {
    id: 'fb-002',
    studentId: 'student-SV2023015',
    studentName: 'Lê Thị Mai',
    studentCode: 'SV2023015',
    roomCode: 'B201',
    title: 'Tiếng ồn giờ nghỉ trưa từ khu vực sân bóng bên cạnh',
    category: 'NOI_QUY',
    categoryLabel: 'Nội quy & Trật tự',
    content: 'Kính gửi BQL, khung giờ từ 12:00 - 13:30 một số bạn hay mở loa kéo tập nhảy tại sân ngoài trời gây ảnh hưởng giấc ngủ của các phòng mặt trước tòa B.',
    status: 'RESOLVED',
    adminResponse: 'Bảo vệ KTX đã trực tiếp nhắc nhở và cắm biển cấm phát nhạc công suất lớn trong khung giờ nghỉ trưa 11:30 - 13:30.',
    respondedBy: 'Đội An ninh KTX',
    createdAt: '2026-10-08 13:00',
    resolvedAt: '2026-10-09 10:00'
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-001',
    timestamp: '2026-10-13 17:50:12',
    userName: 'Hồ Công Tuyến',
    userRole: 'ADMIN',
    action: 'Duyệt chuyển phòng',
    module: 'Quản lý Chuyển phòng',
    details: 'Phê duyệt chuyển sinh viên SV2023042 từ phòng A102 (G03) sang phòng A205 (G01)',
    ipAddress: '192.168.1.102'
  },
  {
    id: 'log-002',
    timestamp: '2026-10-13 16:35:40',
    userName: 'Thợ điện Nguyễn Văn Hương',
    userRole: 'ADMIN',
    action: 'Cập nhật tiến độ sửa chữa',
    module: 'Báo hỏng & Sửa chữa',
    details: 'Chuyển phiếu SC-2026-002 sang trạng thái "Chờ nghiệm thu" sau khi thay dây sen Inox và kiểm tra bình nóng lạnh',
    ipAddress: '192.168.1.115'
  },
  {
    id: 'log-002b',
    timestamp: '2026-10-13 14:05:10',
    userName: 'Thợ điện Thân Đức Hiếu',
    userRole: 'ADMIN',
    action: 'Cập nhật tiến độ sửa chữa',
    module: 'Báo hỏng & Sửa chữa',
    details: 'Chuyển phiếu SC-2026-001 sang trạng thái "Đang sửa", bảo dưỡng quạt trần phòng A101',
    ipAddress: '192.168.1.114'
  },
  {
    id: 'log-003',
    timestamp: '2026-10-13 14:20:05',
    userName: 'Hồ Công Tuyến',
    userRole: 'ADMIN',
    action: 'Điều chỉnh số lượng tài sản',
    module: 'Quản lý Tài sản',
    details: 'Ghi nhận hư hỏng 1 quạt trần phòng A203 có lưu biên bản',
    ipAddress: '192.168.1.102'
  },
  {
    id: 'log-004',
    timestamp: '2026-10-13 09:10:22',
    userName: 'Cán bộ Nguyễn Hải Nam',
    userRole: 'ADMIN',
    action: 'Tạo đợt kiểm kê',
    module: 'Kiểm kê & Bàn giao',
    details: 'Khởi tạo đợt kiểm kê tài sản định kỳ Quý 4 Tòa Nhà 1',
    ipAddress: '192.168.1.105'
  }
];

export const initialInventorySessions: InventorySession[] = [
  {
    id: 'inv-001',
    sessionCode: 'KK-2026-Q4-T1',
    title: 'Kiểm kê tài sản Quý 4/2026 - Tòa Nhà 1',
    scope: 'ALL',
    scopeName: 'Toàn bộ Tòa Nhà 1 (18 phòng SV)',
    date: '2026-10-11',
    status: 'IN_PROGRESS',
    conductedBy: 'Cán bộ Nguyễn Hải Nam & Tổ kiểm kê',
    items: [
      {
        assetId: 'ast-001',
        assetName: 'Giường tầng sắt 1m x 2m',
        bookQuantity: 66,
        actualQuantity: 66,
        diff: 0,
        condition: 'GOOD',
        note: 'Đầy đủ, sơn tĩnh điện còn tốt'
      },
      {
        assetId: 'ast-002',
        assetName: 'Bàn học cá nhân có giá sách',
        bookQuantity: 132,
        actualQuantity: 130,
        diff: -2,
        condition: 'NEEDS_REPAIR',
        note: 'Thiếu 2 bàn tại phòng A202 do hỏng chuyển kho sửa'
      },
      {
        assetId: 'ast-004',
        assetName: 'Quạt trần 3 cánh Vinawind',
        bookQuantity: 36,
        actualQuantity: 36,
        diff: 0,
        condition: 'NEEDS_REPAIR',
        note: '1 quạt tại A203 kêu to cần tra dầu'
      }
    ],
    notes: 'Đang rà soát nốt các phòng tầng 3 Tòa 1.'
  }
];

export const initialHandovers: HandoverRecord[] = [
  {
    id: 'ho-001',
    code: 'BG-2025-0901',
    type: 'CHECK_IN',
    typeName: 'Bàn giao nhận phòng đầu khóa',
    studentId: 'student-SV2023001',
    studentCode: 'SV2023001',
    studentName: 'Nguyễn Văn An',
    roomId: 'room-A-101',
    roomCode: 'A101',
    bedNumber: 'G01',
    handoverBy: 'Hồ Công Tuyến (Quản trị hệ thống)',
    receiverName: 'Nguyễn Văn An',
    date: '2025-09-05',
    items: [
      { name: 'Khung giường tầng & dát giường', quantity: 1, condition: 'Mới 98%', note: 'Không móp méo' },
      { name: 'Bàn học & ghế tựa', quantity: 1, condition: 'Tốt', note: 'Có khóa hộc bàn' },
      { name: 'Tủ cá nhân 1 ngăn', quantity: 1, condition: 'Tốt', note: 'Bàn giao kèm 01 chìa khóa' },
      { name: 'Thẻ phòng & chìa khóa cửa phòng', quantity: 1, condition: 'Tốt', note: 'Chìa chính hãng' }
    ],
    status: 'CONFIRMED',
    notes: 'Sinh viên đã nhận phòng và ký cam kết bảo quản tài sản.'
  }
];

export const initialProfileRequests: ProfileChangeRequest[] = [
  {
    id: 'req-001',
    studentId: 'student-SV2023001',
    studentCode: 'SV2023001',
    studentName: 'Nguyễn Văn An',
    requestedFields: {
      phone: '0981999888',
      emergencyContactPhone: '0977665544'
    },
    reason: 'Thay đổi số điện thoại chính dùng Zalo và số điện thoại phụ huynh mới chuyển mạng.',
    status: 'PENDING',
    requestedAt: '2026-10-13 10:20'
  }
];

export const initialAccounts: UserAccount[] = [
  {
    id: 'acc-admin-1',
    username: 'admin',
    fullName: 'Hồ Công Tuyến (Quản trị hệ thống)',
    role: 'ADMIN',
    email: 'admin.ktx@truong.edu.vn',
    phone: '0901234567',
    status: 'ACTIVE',
    lastLogin: '2026-10-13 18:10'
  },
  {
    id: 'acc-tech-1',
    username: 'hieutd_dien',
    fullName: 'Thân Đức Hiếu (Thợ điện)',
    role: 'ADMIN',
    email: 'hieutd.dien@ktx.edu.vn',
    phone: '0912987654',
    status: 'ACTIVE',
    lastLogin: '2026-10-13 14:05'
  },
  {
    id: 'acc-tech-2',
    username: 'huongnv_dien',
    fullName: 'Nguyễn Văn Hương (Thợ điện)',
    role: 'ADMIN',
    email: 'huongnv.dien@ktx.edu.vn',
    phone: '0903456789',
    status: 'ACTIVE',
    lastLogin: '2026-10-13 16:35'
  },
  {
    id: 'acc-student-1',
    username: 'SV2023001',
    fullName: 'Nguyễn Văn An',
    role: 'STUDENT',
    email: 'sv2023001@sinhvien.edu.vn',
    phone: '0981234567',
    status: 'ACTIVE',
    lastLogin: '2026-10-13 17:40'
  },
  {
    id: 'acc-student-2',
    username: 'SV2023015',
    fullName: 'Lê Thị Mai',
    role: 'STUDENT',
    email: 'sv2023015@sinhvien.edu.vn',
    phone: '0978901234',
    status: 'ACTIVE',
    lastLogin: '2026-10-12 20:15'
  }
];
