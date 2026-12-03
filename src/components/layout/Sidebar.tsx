import React from 'react';
import {
  LayoutDashboard,
  Building,
  Users,
  ArrowLeftRight,
  PackageCheck,
  ClipboardList,
  Wrench,
  Megaphone,
  MessageSquareQuote,
  ShieldCheck,
  FileSpreadsheet,
  Milestone,
  GraduationCap,
  TestTube2,
  LogOut,
  DoorOpen
} from 'lucide-react';
import { useDorm, ActiveTab } from '../../context/DormContext';

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ElementType;
  adminOnly?: boolean;
  studentOnly?: boolean;
  badge?: number | string;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onMobileClose }) => {
  const { currentRole, currentUser, activeTab, setActiveTab, metrics, logout } = useDorm();

  const adminNavGroups: { group: string; items: NavItem[] }[] = [
    {
      group: 'Tổng quan & Điều hành',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard Tổng quan',
          icon: LayoutDashboard
        },
        {
          id: 'security_tests',
          label: 'Kiểm thử 8 Bài Test',
          icon: TestTube2,
          badge: 'RBAC'
        }
      ]
    },
    {
      group: 'Ký túc xá & Lưu trú',
      items: [
        {
          id: 'buildings_rooms',
          label: 'Tòa nhà, Phòng & Giường',
          icon: Building
        },
        {
          id: 'students',
          label: 'Hồ sơ Sinh viên',
          icon: Users,
          badge: metrics.pendingProfileRequestsCount > 0 ? `${metrics.pendingProfileRequestsCount} chờ` : undefined
        },
        {
          id: 'room_transfer',
          label: 'Quản lý Chuyển phòng',
          icon: ArrowLeftRight
        }
      ]
    },
    {
      group: 'Cơ sở vật chất & Kỹ thuật',
      items: [
        {
          id: 'assets',
          label: 'Tài sản & Thiết bị',
          icon: PackageCheck
        },
        {
          id: 'inventory_handover',
          label: 'Kiểm kê & Bàn giao',
          icon: ClipboardList,
          badge: metrics.pendingInventoryCount > 0 ? `${metrics.pendingInventoryCount} đợt` : undefined
        },
        {
          id: 'maintenance',
          label: 'Báo hỏng & Sửa chữa',
          icon: Wrench,
          badge: metrics.newTicketsCount > 0 ? `${metrics.newTicketsCount} mới` : undefined
        }
      ]
    },
    {
      group: 'Tương tác & Quản trị',
      items: [
        {
          id: 'announcements',
          label: 'Thông báo & Tin tức',
          icon: Megaphone
        },
        {
          id: 'feedback',
          label: 'Phản hồi & Kiến nghị',
          icon: MessageSquareQuote
        },
        {
          id: 'reports',
          label: 'Báo cáo & Nhật ký Audit',
          icon: FileSpreadsheet
        },
        {
          id: 'accounts_security',
          label: 'Tài khoản & Bảo mật',
          icon: ShieldCheck
        },
        {
          id: 'roadmap',
          label: 'Lộ trình & Module F',
          icon: Milestone
        }
      ]
    }
  ];

  const studentNavGroups: { group: string; items: NavItem[] }[] = [
    {
      group: 'Không gian Sinh viên',
      items: [
        {
          id: 'student_portal',
          label: 'Cổng thông tin Sinh viên',
          icon: GraduationCap
        },
        {
          id: 'buildings_rooms',
          label: 'Sơ đồ Phòng & Giường',
          icon: DoorOpen
        }
      ]
    },
    {
      group: 'Dịch vụ Ký túc xá',
      items: [
        {
          id: 'maintenance',
          label: 'Báo hỏng Thiết bị của tôi',
          icon: Wrench
        },
        {
          id: 'announcements',
          label: 'Bảng tin Thông báo',
          icon: Megaphone
        },
        {
          id: 'feedback',
          label: 'Ý kiến & Kiến nghị của tôi',
          icon: MessageSquareQuote
        }
      ]
    },
    {
      group: 'Hệ thống & An ninh',
      items: [
        {
          id: 'security_tests',
          label: 'Kiểm thử Bảo mật Backend',
          icon: TestTube2,
          badge: 'Test'
        },
        {
          id: 'roadmap',
          label: 'Lộ trình & Module F',
          icon: Milestone
        }
      ]
    }
  ];

  const currentGroups = currentRole === 'ADMIN' ? adminNavGroups : studentNavGroups;

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    onMobileClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-slate-900/50 md:hidden backdrop-blur-xs"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed md:sticky top-0 md:top-16 z-40 h-full md:h-[calc(100vh-4rem)] w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Mobile Header in drawer */}
        <div className="flex md:hidden items-center justify-between px-4 py-4 border-b border-slate-800">
          <span className="font-bold text-white text-base">Menu Điều hướng</span>
          <button
            onClick={onMobileClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
          >
            ✕
          </button>
        </div>

        {/* Navigation items scrollable area */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {currentGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {group.group}
              </p>
              <div className="space-y-0.5">
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white font-semibold shadow-xs'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-white text-blue-700'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* User Account Session Card at bottom of sidebar */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          <div className="bg-slate-800/80 rounded-lg p-2.5 text-xs border border-slate-700">
            <div className="flex items-center justify-between mb-1">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                currentRole === 'ADMIN' ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'
              }`}>
                {currentRole === 'ADMIN' ? 'ADMIN' : 'STUDENT'}
              </span>
              <span className="text-[10px] font-mono text-emerald-400">Đã xác thực</span>
            </div>
            <p className="text-xs font-semibold text-slate-200 truncate">
              {currentUser?.fullName}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">
              ID: {currentUser?.username}
            </p>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors border border-slate-800"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất phiên</span>
          </button>
        </div>
      </aside>
    </>
  );
};
