import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, Search, User, LogOut, LayoutDashboard, Heart, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/useAuth';

const NAV_LINKS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/governorates', label: 'المحافظات' },
  { to: '/destinations', label: 'الوجهات السياحية' },
  { to: '/culture', label: 'الثقافة اليمنية' },
  { to: '/events', label: 'الفعاليات' },
  { to: '/guides', label: 'المرشدون' },
];

export default function Header() {
  const { status, role, isAdmin, isManager, login, logout } = useAuth();
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    if (q.length === 0) return;
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-screen-xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="القائمة">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <nav className="mt-8 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-base font-semibold text-foreground hover:bg-secondary"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/trips"
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-base font-semibold text-foreground hover:bg-secondary"
              >
                رحلتي
              </Link>
              <Link
                to="/favorites"
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-base font-semibold text-foreground hover:bg-secondary"
              >
                المفضلة
              </Link>
            </nav>
            <form onSubmit={submitSearch} className="mt-6 flex gap-2">
              <Input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="ابحث في اليمن..."
              />
              <Button type="submit" size="icon" aria-label="بحث">
                <Search className="h-4 w-4" />
              </Button>
            </form>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex items-center gap-2">
          <img
            src="https://mgx-backend-cdn.metadl.com/generate/images/1505287/2026-08-19/uy6evvicakcq/logo-discover-yemen.png"
            alt="شعار اكتشف اليمن"
            className="h-10 w-10 object-contain"
          />
          <span className="hidden text-lg font-extrabold text-primary sm:inline">اكتشف اليمن</span>
        </Link>

        <nav className="mr-4 hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-secondary text-primary'
                    : 'text-foreground hover:md:bg-secondary hover:md:text-primary'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <form onSubmit={submitSearch} className="mr-auto hidden items-center gap-2 md:flex">
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="ابحث عن وجهة أو محافظة..."
            className="w-56"
          />
          <Button type="submit" size="icon" variant="secondary" aria-label="بحث">
            <Search className="h-4 w-4" />
          </Button>
        </form>

        <div className="mr-auto flex items-center gap-2 md:mr-2">
          {status === 'loading' && (
            <div className="h-9 w-24 animate-pulse rounded-md bg-secondary" />
          )}

          {status === 'anonymous' && (
            <Button onClick={login} className="font-bold">
              تسجيل الدخول
            </Button>
          )}

          {status === 'authenticated' && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" aria-label="حسابي">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                  <LayoutDashboard className="ml-2 h-4 w-4" />
                  لوحة المستخدم
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/trips')}>
                  <Map className="ml-2 h-4 w-4" />
                  رحلتي
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/favorites')}>
                  <Heart className="ml-2 h-4 w-4" />
                  المفضلة
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <User className="ml-2 h-4 w-4" />
                  الملف الشخصي
                </DropdownMenuItem>
                {(isAdmin || isManager) && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/admin')}>
                      <LayoutDashboard className="ml-2 h-4 w-4" />
                      لوحة التحكم
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/admin/reports')}>
                      التقارير
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-xs text-muted-foreground" disabled>
                  الدور الحالي:{' '}
                  {role === 'Admin'
                    ? 'مسؤول النظام'
                    : role === 'GovernorateManager'
                      ? 'مدير محافظة'
                      : 'سائح'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="ml-2 h-4 w-4" />
                  تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}