import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import BottomNavigation from './bottom-navigation';
import LeftDrawer from './left-drawer';
import RightDrawer from './right-drawer';
import QuickActionsSheet from '../modals/quick-actions-sheet';
import QRScannerModal from '../modals/qr-scanner-modal';
import { useAuth } from '@/hooks/use-auth';
import { useOffline } from '@/hooks/use-offline';
import { Bell, Menu, EllipsisVertical, Bolt } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const { isOnline } = useOffline();
  const [isLeftDrawerOpen, setIsLeftDrawerOpen] = useState(false);
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const formatDateTime = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const getPageTitle = () => {
    switch (location) {
      case '/':
        return 'Dashboard';
      case '/equipment':
        return 'Equipment';
      case '/reservations':
        return 'Reservations';
      case '/requests':
        return 'Requests';
      case '/admin':
        return 'Admin';
      default:
        return 'Crew Gear';
    }
  };

  const toggleLeftDrawer = () => {
    setIsLeftDrawerOpen(!isLeftDrawerOpen);
    if (isRightDrawerOpen) setIsRightDrawerOpen(false);
  };

  const toggleRightDrawer = () => {
    setIsRightDrawerOpen(!isRightDrawerOpen);
    if (isLeftDrawerOpen) setIsLeftDrawerOpen(false);
  };

  const closeDrawers = () => {
    setIsLeftDrawerOpen(false);
    setIsRightDrawerOpen(false);
  };

  const openQuickActions = () => {
    setIsQuickActionsOpen(true);
    closeDrawers();
  };

  const openQRScanner = () => {
    setIsQRScannerOpen(true);
    closeDrawers();
    setIsQuickActionsOpen(false);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Offline Indicator */}
      {!isOnline && (
        <div className="bg-yellow-500 text-white text-center py-2 text-sm z-50">
          <span className="material-icons text-sm mr-1">cloud_off</span>
          You're offline. Changes will sync when reconnected.
        </div>
      )}

      {/* Header */}
      <header className="bg-primary text-white shadow-lg relative z-50 safe-area-top">
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLeftDrawer}
            className="text-white hover:bg-primary-600 ripple p-2 rounded-full"
            data-testid="button-menu"
          >
            <Menu className="h-6 w-6" />
          </Button>
          
          <div className="flex items-center space-x-2">
            <Bolt className="h-6 w-6" />
            <h1 className="text-xl font-medium">Crew Gear</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-primary-600 ripple p-2 rounded-full relative"
              data-testid="button-notifications"
            >
              <Bell className="h-6 w-6" />
              <span className="absolute -top-1 -right-1 bg-secondary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                3
              </span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleRightDrawer}
              className="text-white hover:bg-primary-600 ripple p-2 rounded-full"
              data-testid="button-more"
            >
              <EllipsisVertical className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </header>

      {/* Drawer Overlays */}
      {(isLeftDrawerOpen || isRightDrawerOpen) && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={closeDrawers}
          data-testid="overlay-drawers"
        />
      )}

      {/* Left Drawer */}
      <LeftDrawer 
        isOpen={isLeftDrawerOpen}
        onClose={() => setIsLeftDrawerOpen(false)}
        user={user}
      />

      {/* Right Drawer */}
      <RightDrawer
        isOpen={isRightDrawerOpen}
        onClose={() => setIsRightDrawerOpen(false)}
        onOpenQRScanner={openQRScanner}
        onOpenQuickActions={openQuickActions}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative">
        {children}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-20 right-4 z-30">
        <Button
          onClick={openQuickActions}
          className="w-16 h-16 bg-primary text-white rounded-full shadow-lg ripple"
          data-testid="button-fab"
        >
          <span className="material-icons text-2xl">add</span>
        </Button>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation onNavigate={closeDrawers} />

      {/* Quick Actions Sheet */}
      <QuickActionsSheet
        isOpen={isQuickActionsOpen}
        onClose={() => setIsQuickActionsOpen(false)}
        onOpenQRScanner={openQRScanner}
      />

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
      />
    </div>
  );
}
