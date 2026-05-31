import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Calendar,
  Pill,
  Settings,
  Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Patients", href: "/patients", icon: Users },
  { name: "Doctors", href: "/doctors", icon: Stethoscope },
  { name: "Appointments", href: "/appointments", icon: Calendar },
  { name: "Prescriptions", href: "/prescriptions", icon: Pill },
];

export function Sidebar() {
  const [location] = useLocation();

  const isActive = (href: string) =>
    href === "/" ? location === "/" : location.startsWith(href);

  const navLinkClass = (href: string) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
      isActive(href)
        ? "bg-sidebar-accent text-sidebar-accent-foreground"
        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
    }`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center px-6 border-b border-sidebar-border">
        <Stethoscope className="mr-3 h-6 w-6 text-sidebar-primary" />
        <span className="text-lg font-bold tracking-tight">Godlove Medical</span>
      </div>

      <nav className="flex-1 py-6 px-4 flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.name} href={item.href}>
              <span className={navLinkClass(item.href)} data-testid={`nav-${item.name.toLowerCase()}`}>
                <Icon className="h-5 w-5" />
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <Link href="/settings">
          <span className={navLinkClass("/settings")} data-testid="nav-settings">
            <Settings className="h-5 w-5" />
            Settings
          </span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden md:flex w-64 flex-col fixed inset-y-0 z-50">
        <SidebarContent />
      </div>
      <div className="md:hidden flex h-16 items-center px-4 border-b bg-background fixed top-0 w-full z-40">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="mr-2">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-none">
            <SidebarContent />
          </SheetContent>
        </Sheet>
        <div className="flex items-center">
          <Stethoscope className="mr-2 h-5 w-5 text-primary" />
          <span className="font-semibold text-foreground">Godlove Medical</span>
        </div>
      </div>
    </>
  );
}
