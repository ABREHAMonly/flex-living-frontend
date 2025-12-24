// src/components/layout/Header.tsx - Clean, responsive header
import { Bell, Search, Menu, X, User, Settings, HelpCircle, Building } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onMenuClick: () => void;
  isSidebarOpen?: boolean;
  hasNewNotifications?: boolean;
  onNotificationClick?: () => void;
  isMobile?: boolean;
}

export function Header({ 
  onMenuClick, 
  isSidebarOpen, 
  hasNewNotifications = false,
  onNotificationClick,
  isMobile = false,
}: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-gray-900/95 dark:supports-[backdrop-filter]:bg-gray-900/60 px-4 sm:px-6 lg:px-8">
        {/* Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "h-9 w-9 rounded-lg md:hidden",
            isSidebarOpen ? "bg-accent" : ""
          )}
          onClick={onMenuClick}
          aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {isSidebarOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </Button>

        {/* Logo for mobile when sidebar is closed */}
        {!isSidebarOpen && isMobile && (
          <div className="flex items-center gap-2 md:hidden">
            <div className="h-6 w-6 rounded-md bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <Building className="h-3 w-3 text-white" />
            </div>
            <span className="text-sm font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Flex Living
            </span>
          </div>
        )}

        {/* Breadcrumb/Title */}
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
            Reviews Dashboard
          </h1>
        </div>

        {/* Search Bar - Desktop only */}
        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="search"
              placeholder="Search reviews, properties, guests..."
              className="pl-9 w-full"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Mobile Search Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Help Button */}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Help"
            className="hidden sm:inline-flex"
          >
            <HelpCircle className="h-5 w-5" />
          </Button>

          {/* Settings Button */}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Settings"
            className="hidden md:inline-flex"
          >
            <Settings className="h-5 w-5" />
          </Button>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative"
                onClick={onNotificationClick}
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {hasNewNotifications && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600 border-2 border-white dark:border-gray-900"></span>
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80" align="end" sideOffset={8}>
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notifications</span>
                {hasNewNotifications && (
                  <Badge variant="destructive" className="text-xs">
                    3 New
                  </Badge>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-80 overflow-y-auto">
                <DropdownMenuItem className="flex flex-col items-start p-3 cursor-pointer hover:bg-accent focus:bg-accent">
                  <div className="flex items-center gap-2 w-full">
                    <div className="h-2 w-2 rounded-full bg-blue-500 shrink-0"></div>
                    <span className="font-medium text-sm">New Review</span>
                    <span className="text-xs text-muted-foreground ml-auto">2m ago</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    John Smith left a 5-star review for "Luxury Apartment Downtown"
                  </p>
                </DropdownMenuItem>
                
                <DropdownMenuItem className="flex flex-col items-start p-3 cursor-pointer hover:bg-accent focus:bg-accent">
                  <div className="flex items-center gap-2 w-full">
                    <div className="h-2 w-2 rounded-full bg-yellow-500 shrink-0"></div>
                    <span className="font-medium text-sm">Needs Attention</span>
                    <span className="text-xs text-muted-foreground ml-auto">1h ago</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    3-star review requires action - guest reported maintenance issue
                  </p>
                </DropdownMenuItem>
                
                <DropdownMenuItem className="flex flex-col items-start p-3 cursor-pointer hover:bg-accent focus:bg-accent">
                  <div className="flex items-center gap-2 w-full">
                    <div className="h-2 w-2 rounded-full bg-green-500 shrink-0"></div>
                    <span className="font-medium text-sm">Google Import</span>
                    <span className="text-xs text-muted-foreground ml-auto">3h ago</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    2 new Google reviews imported successfully
                  </p>
                </DropdownMenuItem>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer justify-center text-primary font-medium focus:bg-accent">
                View All Notifications
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* User Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-9 w-9 rounded-full p-0">
                <Avatar className="h-9 w-9 border-2 border-gray-200 dark:border-gray-700">
                  <AvatarImage src="/avatar.png" alt="Manager" />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white">
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" sideOffset={8}>
              <div className="flex items-center gap-3 p-2">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="/avatar.png" alt="Manager" />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white">
                    M
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">Admin User</p>
                  <p className="text-xs text-muted-foreground truncate">admin@flexliving.com</p>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer focus:bg-accent">
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer focus:bg-accent">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-600 dark:focus:bg-red-900/20">
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Mobile Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 md:hidden animate-fade-in">
          <div className="fixed inset-x-0 top-0 z-50 bg-background p-4 animate-slide-in-up">
            <div className="flex items-center gap-2 mb-4">
              <Search className="h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search reviews, properties, guests..."
                className="flex-1"
                autoFocus
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}