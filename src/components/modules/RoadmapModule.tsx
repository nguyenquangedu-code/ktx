import React from 'react';
import {
  Milestone,
  CheckCircle2,
  Clock,
  AlertCircle,
  Database,
  Server,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  DollarSign
} from 'lucide-react';

export const RoadmapModule: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Lộ trình Phát triển & Trạng thái Triển khai Hệ thống
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Minh bạch phạm vi chức năng Giai đoạn 1 (Prototype hoàn chỉnh) và Kế hoạch Giai đoạn 2 (Backend Laravel & MySQL)
        </p>
      </div>

      {/* Module F Notice Card */}
      <div className="bg-amber-50/80 border border-amber-300 rounded-xl p-5 shadow-xs">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-amber-950">
                Module F — Phí, Điện nước & Công nợ
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900">
                CHƯA TRIỂN KHAI — GIAI ĐOẠN SAU
              </span>
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              Tuân thủ chỉ thị nghiêm ngặt từ bản đặc tả nghiệp vụ: Phiên bản đầu tiên tuyệt đối <strong>tạm hoãn</strong>, không khởi tạo màn hình, API, bảng cơ sở dữ liệu hoặc biểu đồ tài chính giả mạo trên Dashboard. Phân hệ tài chính sẽ được thiết kế đầy đủ sau khi hệ sinh thái dữ liệu phòng, giường, sinh viên và kiểm toán vận hành đã ổn định tại Giai đoạn 2.
            </p>
          </div>
        </div>
      </div>

      {/* Implementation Status Matrix: Thật vs Prototype vs Chưa triển khai */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-600" />
          <span>Bảng Đối soát Tình trạng Triển khai Chức năng (Giai đoạn 1)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Column 1: Hoạt động tương tác đầy đủ */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-3">
            <div className="flex items-center gap-2 font-bold text-emerald-900 text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Đã hoàn thành tương tác</span>
            </div>
            <ul className="space-y-1.5 text-emerald-800 text-[11px]">
              <li>✓ Dashboard tính toán sức chứa & lấp đầy tự động</li>
              <li>✓ Quản lý 2 tòa: 41 phòng SV + 1 phòng Quản lý riêng</li>
              <li>✓ Phân bổ 304 giường duyệt, 279 sinh viên ở, 25 giường trống</li>
              <li>✓ Sơ đồ phòng & giường trực quan với trạng thái màu sắc</li>
              <li>✓ Tạo mã QR SVG chuẩn cho mọi phòng & tài sản</li>
              <li>✓ Quy trình chuyển phòng 7 bước kiểm soát sức chứa & giới tính</li>
              <li>✓ Phân hệ Báo hỏng - Sửa chữa với vòng đời 8 trạng thái</li>
              <li>✓ Kiểm kê tài sản: tính chênh lệch Thực tế − Sổ sách</li>
              <li>✓ Biên bản bàn giao nhận/trả phòng</li>
              <li>✓ Yêu cầu sửa hồ sơ sinh viên & BQL phê duyệt</li>
              <li>✓ Nhật ký kiểm toán Audit log lưu vết mọi thay đổi</li>
              <li>✓ Chuyển đổi vai trò linh hoạt: Admin ⇄ Sinh viên</li>
            </ul>
          </div>

          {/* Column 2: Prototype Web */}
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
            <div className="flex items-center gap-2 font-bold text-blue-900 text-sm">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Cơ chế Prototype Web</span>
            </div>
            <ul className="space-y-1.5 text-blue-800 text-[11px]">
              <li>⚙ Lưu trữ dữ liệu mẫu độc lập qua React State & LocalStorage</li>
              <li>⚙ Nút "Khôi phục dữ liệu gốc" để hoàn nguyên tham chiếu ban đầu</li>
              <li>⚙ Mô phỏng luồng đăng nhập nhanh theo vai trò không cần mật khẩu thật</li>
              <li>⚙ Mô phỏng camera quét mã QR qua dropdown mẫu phòng & tài sản</li>
              <li>⚙ Sao lưu cơ sở dữ liệu định dạng JSON tải về máy người dùng</li>
            </ul>
          </div>

          {/* Column 3: Giai đoạn sau */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <Milestone className="w-4 h-4 text-slate-500" />
              <span>Lộ trình Giai đoạn 2</span>
            </div>
            <ul className="space-y-1.5 text-slate-600 text-[11px]">
              <li>⏳ <strong>Module F</strong>: Quản lý thu phí phòng, điện nước lũy tiến, hóa đơn & công nợ</li>
              <li>⏳ Cổng thanh toán trực tuyến (VNPAY / MoMo / Chuyển khoản QR Napas)</li>
              <li>⏳ Đăng nhập băm mật khẩu Bcrypt + JWT/Session Cookie an toàn</li>
              <li>⏳ Triển khai Backend chính thức bằng PHP / Laravel 11</li>
              <li>⏳ Cơ sở dữ liệu quan hệ MySQL / MariaDB với Migration & Foreign Keys</li>
              <li>⏳ Tích hợp camera thực tế từ thiết bị di động qua WebRTC Scanner</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Target Production Architecture (Laravel / PHP / MySQL) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
          <Server className="w-4 h-4 text-indigo-600" />
          <span>Kiến trúc Cơ sở dữ liệu & Backend Laravel Sản xuất (Production)</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
            <p className="font-bold text-slate-900 mb-1">1. Phân hệ Phòng ốc</p>
            <p className="text-[11px] text-slate-500 font-mono">
              buildings, floors, rooms, beds
            </p>
            <p className="text-[11px] text-slate-600 mt-1">
              Khóa ngoại `room_id`, unique `(room_id, bed_number)`
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
            <p className="font-bold text-slate-900 mb-1">2. Lưu trú & Chuyển phòng</p>
            <p className="text-[11px] text-slate-500 font-mono">
              students, residence_records, room_transfers
            </p>
            <p className="text-[11px] text-slate-600 mt-1">
              Chỉ 1 record active/sinh viên; lưu vết chuyển
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
            <p className="font-bold text-slate-900 mb-1">3. Tài sản & Kiểm kê</p>
            <p className="text-[11px] text-slate-500 font-mono">
              assets, asset_transactions, inventory_sessions
            </p>
            <p className="text-[11px] text-slate-600 mt-1">
              Lưu chênh lệch, bắt buộc ghi log lý do
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
            <p className="font-bold text-slate-900 mb-1">4. Sửa chữa & Audit</p>
            <p className="text-[11px] text-slate-500 font-mono">
              maintenance_tickets, ticket_timelines, audit_logs
            </p>
            <p className="text-[11px] text-slate-600 mt-1">
              8 trạng thái, người duyệt nghiệm thu
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
