import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Menu, X, User, LogOut, Waves } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

const publicLinks = [
  { href: '/', label: 'Главная' },
  { href: '/services', label: 'Прайс' },
  { href: '/book', label: 'Записаться' },
];

const customerLinks = [
  { href: '/my-bookings', label: 'Мои записи' },
  { href: '/vehicles', label: 'Мои авто' },
  { href: '/profile', label: 'Профиль' },
];

export default function PublicLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg gradient-ocean flex items-center justify-center">
              <Waves className="h-4 w-4 text-white" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-foreground">
              OCEAN
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {publicLinks.map(link => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  location.pathname === link.href
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user && customerLinks.map(link => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  location.pathname === link.href
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <Button variant="ghost" size="sm" onClick={signOut} className="ml-2">
                <LogOut className="h-4 w-4 mr-1" />
                Выйти
              </Button>
            ) : (
              <Link to="/login">
                <Button variant="default" size="sm" className="ml-2">
                  <User className="h-4 w-4 mr-1" />
                  Войти
                </Button>
              </Link>
            )}
          </nav>

          {/* Mobile burger */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border/50 bg-card p-4 space-y-1 animate-fade-in">
            {publicLinks.map(link => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm font-medium ${
                  location.pathname === link.href
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user && customerLinks.map(link => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm font-medium ${
                  location.pathname === link.href
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-border/50">
              {user ? (
                <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => { signOut(); setMobileOpen(false); }}>
                  <LogOut className="h-4 w-4 mr-2" /> Выйти
                </Button>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="default" size="sm" className="w-full">
                    <User className="h-4 w-4 mr-2" /> Войти
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/50 bg-card py-10">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg gradient-ocean flex items-center justify-center">
              <Waves className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-display text-sm font-bold tracking-tight">OCEAN</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Ocean. Все права защищены.
          </p>
        </div>
      </footer>
    </div>
  );
}
