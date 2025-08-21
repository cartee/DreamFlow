import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Home, Bolt, CalendarCheck, HelpCircle } from 'lucide-react';

interface BottomNavigationProps {
  onNavigate?: () => void;
}

export default function BottomNavigation({ onNavigate }: BottomNavigationProps) {
  const [location, navigate] = useLocation();

  const handleNavigate = (path: string) => {
    navigate(path);
    onNavigate?.();
  };

  const navItems = [
    {
      path: '/',
      icon: Home,
      label: 'Home',
      testId: 'nav-home'
    },
    {
      path: '/equipment',
      icon: Bolt,
      label: 'Equipment',
      testId: 'nav-equipment'
    },
    {
      path: '/reservations',
      icon: CalendarCheck,
      label: 'Reservations',
      testId: 'nav-reservations'
    },
    {
      path: '/requests',
      icon: HelpCircle,
      label: 'Requests',
      testId: 'nav-requests'
    },
  ];

  return (
    <nav className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-2 safe-area-bottom">
      <div className="flex justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <Button
              key={item.path}
              variant="ghost"
              onClick={() => handleNavigate(item.path)}
              className={`flex flex-col items-center py-2 px-3 ripple tap-target ${
                isActive
                  ? 'text-primary'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
              data-testid={item.testId}
            >
              <Icon className="h-6 w-6" />
              <span className="text-xs font-medium mt-1">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
