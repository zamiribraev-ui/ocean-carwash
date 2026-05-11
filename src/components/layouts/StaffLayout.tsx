import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { LayoutDashboard, ListChecks, Settings, Wrench, Clock, FileText, LogOut, ChevronLeft, Waves } from 'lucide-react';
import { Button } from '@/components/ui/button';

const operatorLinks = [
  { href: '/operator/queue', label: 'Очередь', icon: ListChecks },
];

const adminLinks = [
  { href: '/admin/settings', label: 'Настройки', icon: Settings },
  { href: '/admin/services', label: 'Услуги', icon: Wrench },
  { href: '/admin/schedule', label: 'Расписание', icon: Clock },
  { href: '/admin/templates', label: 'Шаблоны', icon: FileText },
];

export default function StaffLayout({ children }: { children: ReactNode }) {
  const { signOut, hasRole } = useAuth();
  const location = useLocation();
  const isAdmin = hasRole('admin');

  const links = [
    ...operatorLinks,
    ...(isAdmin ? adminLinks : []),
  ];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-border bg-card p-4">
        <Link to="/" className="flex items-center gap-2.5 mb-8">
          <div className="w-8 h-8 rounded-lg gradient-ocean flex items-center justify-center">
            <Waves className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-foreground">OCEAN</span>
        </Link>

        <nav className="flex-1 space-y-1">
          {links.map(link => {
            const Icon = link.icon;
            const active = location.pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                to={link.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <Button variant="ghost" size="sm" className="justify-start mt-4" onClick={signOut}>
          <LogOut className="h-4 w-4 mr-2" /> Выйти
        </Button>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between px-4">
          <Link to="/" className="font-display text-base font-bold text-foreground">
            Ocean
          </Link>
          <div className="flex items-center gap-1 overflow-x-auto">
            {links.map(link => {
              const Icon = link.icon;
              const active = location.pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`p-2 rounded-md ${active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
                >
                  <Icon className="h-4 w-4" />
                </Link>
              );
            })}
            <button onClick={signOut} className="p-2 text-muted-foreground">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 md:p-6 p-4 pt-16 md:pt-6 overflow-auto">
        {children}
      </main>
    </div>
  );
}
