import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/use-auth';
import { 
  User, 
  Users, 
  Bell, 
  Settings, 
  HelpCircle, 
  LogOut,
  ChevronRight,
  ArrowLeftRight
} from 'lucide-react';
import type { User as UserType } from '@/types';

interface LeftDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserType | null;
}

export default function LeftDrawer({ isOpen, onClose, user }: LeftDrawerProps) {
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    onClose();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleDisplay = (role: string) => {
    switch (role) {
      case 'CrewMember':
        return 'Crew Member';
      case 'CrewLead':
        return 'Crew Lead';
      case 'ShopTech':
        return 'Shop Tech';
      case 'Admin':
        return 'Administrator';
      default:
        return role;
    }
  };

  return (
    <nav 
      className={`fixed left-0 top-0 h-full w-80 bg-white dark:bg-gray-800 shadow-xl z-50 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
      data-testid="drawer-left"
    >
      <div className="flex flex-col h-full">
        {/* User Profile Section */}
        <div className="bg-primary text-white p-6">
          <div className="flex items-center space-x-3">
            <Avatar className="w-12 h-12">
              <AvatarFallback className="bg-primary-600 text-white">
                {user ? getInitials(user.name) : 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-medium" data-testid="text-user-name">
                {user?.name || 'Unknown User'}
              </h3>
              <p className="text-primary-100 text-sm" data-testid="text-user-role">
                {user ? getRoleDisplay(user.role) : 'No Role'}
              </p>
            </div>
          </div>
          {user?.crewId && (
            <div className="mt-3 text-primary-100 text-sm flex items-center">
              <Users className="h-4 w-4 mr-1" />
              <span data-testid="text-user-crew">Landscaping Team A</span>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <div className="flex-1 py-4">
          <Link href="/profile">
            <Button
              variant="ghost"
              className="w-full justify-start px-6 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 ripple"
              onClick={onClose}
              data-testid="link-profile"
            >
              <User className="mr-3 h-5 w-5" />
              Profile
            </Button>
          </Link>

          <Button
            variant="ghost"
            className="w-full justify-between px-6 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 ripple"
            data-testid="button-crew-switcher"
          >
            <div className="flex items-center">
              <ArrowLeftRight className="mr-3 h-5 w-5" />
              Switch Crew
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </Button>

          <Link href="/notifications">
            <Button
              variant="ghost"
              className="w-full justify-between px-6 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 ripple"
              onClick={onClose}
              data-testid="link-notifications"
            >
              <div className="flex items-center">
                <Bell className="mr-3 h-5 w-5" />
                Notifications
              </div>
              <span className="bg-secondary text-white text-xs rounded-full px-2 py-1" data-testid="badge-notification-count">
                3
              </span>
            </Button>
          </Link>

          <Link href="/settings">
            <Button
              variant="ghost"
              className="w-full justify-start px-6 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 ripple"
              onClick={onClose}
              data-testid="link-settings"
            >
              <Settings className="mr-3 h-5 w-5" />
              Settings
            </Button>
          </Link>

          <Link href="/help">
            <Button
              variant="ghost"
              className="w-full justify-start px-6 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 ripple"
              onClick={onClose}
              data-testid="link-help"
            >
              <HelpCircle className="mr-3 h-5 w-5" />
              Help & Support
            </Button>
          </Link>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-4">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start px-2 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 ripple"
            data-testid="button-logout"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </Button>
        </div>
      </div>
    </nav>
  );
}
