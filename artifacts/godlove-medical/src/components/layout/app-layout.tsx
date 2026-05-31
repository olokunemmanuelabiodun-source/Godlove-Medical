import { type ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { NotificationBell } from "./notification-bell";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      {/* Mobile topbar — notification bell visible on mobile */}
      <div className="md:hidden fixed top-0 right-0 z-50 flex items-center h-16 pr-4">
        <NotificationBell />
      </div>
      <main className="md:pl-64 pt-16 md:pt-0 min-h-screen flex flex-col">
        {/* Desktop topbar strip */}
        <div className="hidden md:flex items-center justify-end px-6 py-3 border-b bg-background/95 backdrop-blur-sm sticky top-0 z-30">
          <NotificationBell />
        </div>
        <div className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
