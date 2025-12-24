// src/components/layout/Sidebar.tsx - Clean, non-scrollable version
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Star,
  Home,
  Globe,
  Settings,
  FileText,
  X,
  Building,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useEffect } from 'react';

const navItems = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    href: '/',
    badge: null,
  },
  {
    title: 'Reviews',
    icon: Star,
    href: '/reviews',
    badge: null, // Remove badge count as it was causing issues
  },
  {
    title: 'Properties',
    icon: Home,
    href: '/properties',
    badge: null,
  },
  {
    title: 'Google Reviews',
    icon: Globe,
    href: '/google',
    badge: null,
  },
  {
    title: 'Settings',
    icon: Settings,
    href: '/settings',
    badge: null,
  },
];

const bottomNavItems = [
  {
    title: 'Documentation',
    icon: FileText,
    href: 'https://docs.flexliving.com',
    external: true,
  },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  hasNewNotifications?: boolean;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && onClose && window.innerWidth < 768) {
        const sidebar = document.querySelector('.sidebar-container');
        if (sidebar && !sidebar.contains(event.target as Node)) {
          onClose();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  // Close sidebar on escape key press
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={cn(
          'sidebar-container fixed inset-y-0 left-0 z-40 w-64 flex flex-col border-r bg-background shadow-lg transition-all duration-300 ease-in-out transform',
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          'md:relative md:inset-auto md:z-auto'
        )}
        style={{ 
          height: '100vh',
          position: 'fixed',
        }}
      >
        {/* Logo Section */}
        <div className="flex h-16 items-center justify-between border-b px-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600">
              <Building className="h-4 w-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Flex Living
              </span>
              <span className="text-xs text-muted-foreground truncate">Reviews Dashboard</span>
            </div>
          </div>
          
          {/* Close button for mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-8 w-8 shrink-0"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="border-b p-4 shrink-0">
          <div className="rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse-subtle"></div>
                <span className="text-xs font-medium">System Status</span>
              </div>
              <Badge variant="outline" className="text-xs px-2 py-0.5">
                Live
              </Badge>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Sync Status</span>
                <span className="font-medium text-green-600">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Last Updated</span>
                <span className="font-medium">2 min ago</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Navigation - Scrollable */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar">
          <div className="space-y-1">
            {navItems.map((item) => {
              
              return (
                <NavLink
                  key={item.href}
                  to={item.href}
                  onClick={onClose}
                  className={({ isActive: active }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                      active
                        ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 text-blue-700 dark:text-blue-300 border-l-3 border-blue-500'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )
                  }
                >
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  <span className="flex-1 truncate">{item.title}</span>
                  {item.badge && (
                    <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-xs font-medium text-white shrink-0">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>

          <Separator className="my-6" />

          {/* Bottom Navigation */}
          <div className="space-y-1">
            {bottomNavItems.map((item) => {
              
              return (
                <NavLink
                  key={item.href}
                  to={item.href}
                  onClick={onClose}
                  className={({ isActive: active }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                      active
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )
                  }
                >
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  <span className="flex-1 truncate">{item.title}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Fixed Footer */}
        <div className="border-t p-4 shrink-0">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shrink-0">
              <span className="text-xs font-medium text-white">AD</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Admin User</p>
              <p className="text-xs text-muted-foreground truncate">Flex Living Manager</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}