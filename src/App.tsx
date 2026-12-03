import React, { useState } from 'react';
import { DormProvider, useDorm } from './context/DormContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { LoginView } from './components/auth/LoginView';
import { DashboardModule } from './components/modules/DashboardModule';
import { BuildingsRoomsModule } from './components/modules/BuildingsRoomsModule';
import { StudentsModule } from './components/modules/StudentsModule';
import { RoomTransferModule } from './components/modules/RoomTransferModule';
import { AssetsModule } from './components/modules/AssetsModule';
import { InventoryHandoverModule } from './components/modules/InventoryHandoverModule';
import { MaintenanceModule } from './components/modules/MaintenanceModule';
import { AnnouncementsModule } from './components/modules/AnnouncementsModule';
import { FeedbackModule } from './components/modules/FeedbackModule';
import { AccountsSecurityModule } from './components/modules/AccountsSecurityModule';
import { ReportsModule } from './components/modules/ReportsModule';
import { RoadmapModule } from './components/modules/RoadmapModule';
import { StudentPortalModule } from './components/modules/StudentPortalModule';
import { SecurityTestModule } from './components/modules/SecurityTestModule';
import { AccessDeniedView } from './components/common/AccessDeniedView';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const AppContent: React.FC = () => {
  const { isAuthenticated, authLoading, activeTab, toastMessage, setToastMessage } = useDorm();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // If loading session check
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs text-slate-400 font-mono">Đang kiểm tra phiên làm việc an toàn từ Backend...</p>
      </div>
    );
  }

  // If not authenticated, render Login view
  if (!isAuthenticated) {
    return <LoginView />;
  }

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardModule />;
      case 'buildings_rooms':
        return <BuildingsRoomsModule />;
      case 'students':
        return <StudentsModule />;
      case 'room_transfer':
        return <RoomTransferModule />;
      case 'assets':
        return <AssetsModule />;
      case 'inventory_handover':
        return <InventoryHandoverModule />;
      case 'maintenance':
        return <MaintenanceModule />;
      case 'announcements':
        return <AnnouncementsModule />;
      case 'feedback':
        return <FeedbackModule />;
      case 'accounts_security':
        return <AccountsSecurityModule />;
      case 'reports':
        return <ReportsModule />;
      case 'roadmap':
        return <RoadmapModule />;
      case 'student_portal':
        return <StudentPortalModule />;
      case 'security_tests':
        return <SecurityTestModule />;
      case 'access_denied':
        return <AccessDeniedView />;
      default:
        return <DashboardModule />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Top Header */}
      <Header onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)} />

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
        />

        {/* Viewport Main Canvas */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto w-full">
          {renderActiveModule()}
        </main>
      </div>

      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-in slide-in-from-bottom-5 fade-in duration-200">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-xs font-medium text-white ${
              toastMessage.type === 'success'
                ? 'bg-emerald-600 border-emerald-500'
                : toastMessage.type === 'error'
                ? 'bg-rose-600 border-rose-500'
                : 'bg-slate-800 border-slate-700'
            }`}
          >
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-100" />
            ) : toastMessage.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-100" />
            ) : (
              <Info className="w-4 h-4 shrink-0 text-blue-200" />
            )}
            <span className="flex-1 leading-snug">{toastMessage.text}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="p-1 hover:bg-white/20 rounded-md transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <DormProvider>
      <AppContent />
    </DormProvider>
  );
}
