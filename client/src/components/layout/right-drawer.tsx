import { Button } from '@/components/ui/button';
import { QrCode, CalendarPlus, AlertTriangle, Wrench } from 'lucide-react';

interface RightDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQRScanner: () => void;
  onOpenQuickActions: () => void;
}

export default function RightDrawer({ 
  isOpen, 
  onClose, 
  onOpenQRScanner, 
  onOpenQuickActions 
}: RightDrawerProps) {

  const quickActions = [
    {
      id: 'scan-qr',
      title: 'Scan QR Code',
      description: 'Quick equipment lookup',
      icon: QrCode,
      bgColor: 'bg-primary-100',
      iconColor: 'text-primary-600',
      onClick: onOpenQRScanner,
      testId: 'button-scan-qr'
    },
    {
      id: 'new-reservation',
      title: 'New Reservation',
      description: 'Reserve equipment',
      icon: CalendarPlus,
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
      onClick: () => {
        console.log('Opening reservation form...');
        onClose();
      },
      testId: 'button-new-reservation'
    },
    {
      id: 'report-issue',
      title: 'Report Issue',
      description: 'Equipment problem',
      icon: AlertTriangle,
      bgColor: 'bg-red-100',
      iconColor: 'text-red-600',
      onClick: () => {
        console.log('Opening issue report form...');
        onClose();
      },
      testId: 'button-report-issue'
    },
    {
      id: 'request-service',
      title: 'Request Service',
      description: 'On-site maintenance',
      icon: Wrench,
      bgColor: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
      onClick: () => {
        console.log('Opening service request form...');
        onClose();
      },
      testId: 'button-request-service'
    }
  ];

  return (
    <nav 
      className={`fixed right-0 top-0 h-full w-80 bg-white dark:bg-gray-800 shadow-xl z-50 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
      data-testid="drawer-right"
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-medium text-gray-900 dark:text-white">Quick Actions</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Fast access to common tasks</p>
        </div>

        {/* Quick Actions */}
        <div className="flex-1 py-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            
            return (
              <Button
                key={action.id}
                variant="ghost"
                onClick={action.onClick}
                className="w-full justify-start px-6 py-4 h-auto text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 ripple"
                data-testid={action.testId}
              >
                <div className={`w-12 h-12 ${action.bgColor} rounded-full flex items-center justify-center mr-4`}>
                  <Icon className={`h-6 w-6 ${action.iconColor}`} />
                </div>
                <div className="text-left">
                  <div className="font-medium">{action.title}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{action.description}</div>
                </div>
              </Button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
