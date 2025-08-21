import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { QrCode, CalendarPlus, AlertTriangle, Wrench } from 'lucide-react';

interface QuickActionsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQRScanner: () => void;
}

export default function QuickActionsSheet({ 
  isOpen, 
  onClose, 
  onOpenQRScanner 
}: QuickActionsSheetProps) {

  const quickActions = [
    {
      id: 'scan-qr',
      title: 'Scan QR',
      description: 'Equipment lookup',
      icon: QrCode,
      bgColor: 'bg-primary-500',
      onClick: onOpenQRScanner,
      testId: 'action-scan-qr'
    },
    {
      id: 'reserve',
      title: 'Reserve',
      description: 'Book equipment',
      icon: CalendarPlus,
      bgColor: 'bg-blue-500',
      onClick: () => {
        console.log('Opening reservation form...');
        onClose();
      },
      testId: 'action-reserve'
    },
    {
      id: 'report-issue',
      title: 'Report Issue',
      description: 'Equipment problem',
      icon: AlertTriangle,
      bgColor: 'bg-red-500',
      onClick: () => {
        console.log('Opening issue report form...');
        onClose();
      },
      testId: 'action-report-issue'
    },
    {
      id: 'request-service',
      title: 'Request Service',
      description: 'On-site help',
      icon: Wrench,
      bgColor: 'bg-yellow-500',
      onClick: () => {
        console.log('Opening service request form...');
        onClose();
      },
      testId: 'action-request-service'
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-0 gap-0" data-testid="sheet-quick-actions">
        {/* Handle Bar */}
        <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mt-3 mb-6"></div>
        
        {/* Header */}
        <div className="px-6 pb-6">
          <h3 className="text-xl font-medium text-gray-900 dark:text-white">Quick Actions</h3>
        </div>

        {/* Actions Grid */}
        <div className="grid grid-cols-2 gap-4 px-6 pb-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            
            return (
              <Button
                key={action.id}
                variant="ghost"
                onClick={action.onClick}
                className="flex flex-col items-center p-6 bg-gray-50 dark:bg-gray-800 rounded-xl ripple h-auto"
                data-testid={action.testId}
              >
                <div className={`w-16 h-16 ${action.bgColor} rounded-full flex items-center justify-center mb-3`}>
                  <Icon className="h-8 w-8 text-white" />
                </div>
                <span className="font-medium text-gray-900 dark:text-white">{action.title}</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">{action.description}</span>
              </Button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
