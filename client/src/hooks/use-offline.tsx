import { useState, useEffect } from 'react';

interface OfflineData {
  type: string;
  data: any;
  timestamp: number;
}

export function useOffline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineQueue, setOfflineQueue] = useState<OfflineData[]>([]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Process offline queue
      processOfflineQueue();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const addToOfflineQueue = (type: string, data: any) => {
    const offlineData: OfflineData = {
      type,
      data,
      timestamp: Date.now(),
    };

    setOfflineQueue(prev => [...prev, offlineData]);
    // Also store in localStorage for persistence
    const stored = localStorage.getItem('offline-queue');
    const queue = stored ? JSON.parse(stored) : [];
    queue.push(offlineData);
    localStorage.setItem('offline-queue', JSON.stringify(queue));
  };

  const processOfflineQueue = async () => {
    const stored = localStorage.getItem('offline-queue');
    if (!stored) return;

    const queue: OfflineData[] = JSON.parse(stored);
    
    // Process each item in the queue
    for (const item of queue) {
      try {
        await processOfflineItem(item);
      } catch (error) {
        console.error('Failed to process offline item:', error);
        // Keep failed items in queue for retry
        continue;
      }
    }

    // Clear successfully processed items
    localStorage.removeItem('offline-queue');
    setOfflineQueue([]);
  };

  const processOfflineItem = async (item: OfflineData) => {
    // Process different types of offline actions
    switch (item.type) {
      case 'CREATE_RESERVATION':
        // Send reservation to API
        await fetch('/api/reservations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.data),
        });
        break;
      case 'REPORT_ISSUE':
        await fetch('/api/issues', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.data),
        });
        break;
      case 'CREATE_SERVICE_REQUEST':
        await fetch('/api/service-requests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.data),
        });
        break;
      default:
        console.warn('Unknown offline item type:', item.type);
    }
  };

  return {
    isOnline,
    offlineQueue,
    addToOfflineQueue,
    processOfflineQueue,
  };
}
