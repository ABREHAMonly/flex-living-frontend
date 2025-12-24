// src/App.tsx - UPDATED with public route
import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import Dashboard from '@/pages/Dashboard';
import PropertyPage from '@/pages/PropertyPage';
import { PropertiesPage } from '@/pages/PropertiesPage';
import { ReviewsPage } from '@/pages/ReviewsPage';
import { GoogleReviewsPage } from '@/pages/GoogleReviewsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { PublicPropertyPage } from '@/pages/PublicPropertyPage'; // Add this import
import { ErrorBoundary } from '@/components/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hasNewNotifications, setHasNewNotifications] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close sidebar when clicking on overlay or resizing to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarOpen]);

  // Mark notifications as read when clicked
  const markNotificationsAsRead = () => {
    setHasNewNotifications(false);
  };

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Router>
          <div className="flex h-screen bg-background overflow-hidden">
            {/* Public routes without sidebar/header */}
            <Routes>
              <Route path="/property/:id/public" element={<PublicPropertyPage />} />
              <Route path="*" element={
                <>
                  {/* Fixed Sidebar for dashboard routes */}
                  <Sidebar 
                    isOpen={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                    hasNewNotifications={hasNewNotifications}
                  />
                  
                  {/* Main Content Area for dashboard routes */}
                  <div className="flex-1 flex flex-col min-w-0 md:ml-64">
                    {/* Fixed Header */}
                    <Header 
                      onMenuClick={() => setSidebarOpen(!sidebarOpen)}
                      isSidebarOpen={sidebarOpen}
                      hasNewNotifications={hasNewNotifications}
                      onNotificationClick={markNotificationsAsRead}
                      isMobile={isMobile}
                    />
                    
                    {/* Scrollable Main Content */}
                    <main className="flex-1 overflow-y-auto bg-gray-50/50 dark:bg-gray-900/50">
                      <div className="p-4 md:p-6 lg:p-8 max-w-full">
                        <Routes>
                          <Route path="/" element={<Dashboard />} />
                          <Route path="/reviews" element={<ReviewsPage />} />
                          <Route path="/properties" element={<PropertiesPage />} />
                          <Route path="/property/:id" element={<PropertyPage />} />
                          <Route path="/google" element={<GoogleReviewsPage />} />
                          <Route path="/settings" element={<SettingsPage />} />
                          <Route path="/properties" element={<Navigate to="/" replace />} />
                          <Route path="/analytics" element={<Navigate to="/" replace />} />
                          <Route path="/guests" element={<Navigate to="/" replace />} />
                          <Route path="/calendar" element={<Navigate to="/" replace />} />
                          <Route path="/reports" element={<Navigate to="/" replace />} />
                          <Route path="/help" element={<Navigate to="/settings" replace />} />
                          <Route path="/property/:id/public" element={<Navigate to="/" replace />} />
                          <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                      </div>
                    </main>
                  </div>
                </>
              } />
            </Routes>
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'hsl(var(--background))',
                color: 'hsl(var(--foreground))',
                fontSize: '14px',
                maxWidth: '400px',
                border: '1px solid hsl(var(--border))',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: 'hsl(var(--success))',
                  secondary: 'hsl(var(--success-foreground))',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: 'hsl(var(--destructive))',
                  secondary: 'hsl(var(--destructive-foreground))',
                },
              },
            }}
          />
        </Router>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;