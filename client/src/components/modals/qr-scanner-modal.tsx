import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Camera, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QRScannerModal({ isOpen, onClose }: QRScannerModalProps) {
  const [manualCode, setManualCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const { toast } = useToast();

  const handleScan = () => {
    setIsScanning(true);
    // Simulate QR scanning
    setTimeout(() => {
      setIsScanning(false);
      toast({
        title: "QR Code Scanned",
        description: "Equipment found: STIHL MS 261 Chainsaw",
      });
      onClose();
    }, 2000);
  };

  const handleManualEntry = () => {
    if (manualCode.trim()) {
      toast({
        title: "Equipment Found",
        description: `Looking up equipment: ${manualCode}`,
      });
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-qr-scanner">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            QR Scanner
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Camera View Placeholder */}
          <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600">
            {isScanning ? (
              <div className="text-center">
                <div className="animate-pulse">
                  <Camera className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">Scanning...</p>
                </div>
                <div className="mt-4 w-16 h-16 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            ) : (
              <div className="text-center">
                <Camera className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">Position QR code in frame</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handleScan}
              disabled={isScanning}
              className="w-full"
              data-testid="button-start-scan"
            >
              {isScanning ? 'Scanning...' : 'Start Scanning'}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-300 dark:border-gray-600" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-gray-800 px-2 text-gray-500">Or</span>
              </div>
            </div>

            {/* Manual Entry */}
            <div className="space-y-2">
              <Label htmlFor="manual-code">Enter Code Manually</Label>
              <div className="flex space-x-2">
                <Input
                  id="manual-code"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="e.g., CG-SAW-001"
                  data-testid="input-manual-code"
                />
                <Button
                  onClick={handleManualEntry}
                  disabled={!manualCode.trim()}
                  data-testid="button-manual-lookup"
                >
                  Lookup
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
