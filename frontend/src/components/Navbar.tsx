import { useNavigate } from 'react-router-dom';
import useAuthStore from 'src/store/authStore';
import { Badge } from 'src/components/ui/badge';
import { Button } from 'src/components/ui/button';

export default function Navbar() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logoutStore = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logoutStore();
    navigate('/login');
  };

  const getRoleBadgeClass = (role: string) => {
    const normalized = role?.toLowerCase() || '';
    if (normalized === 'admin') {
      return 'bg-blue-500/10 text-blue-500 border-blue-500/25 hover:bg-blue-500/20';
    }
    if (normalized === 'reporter') {
      return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25 hover:bg-emerald-500/20';
    }
    if (normalized === 'editor') {
      return 'bg-amber-500/10 text-amber-500 border-amber-500/25 hover:bg-amber-500/20';
    }
    return 'bg-slate-500/10 text-slate-500 border-slate-500/25 hover:bg-slate-500/20';
  };

  const formatName = (name: string) => {
    if (!name) return '';
    return name
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/60">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg tracking-tight text-text-primary">
            Court Reporting
          </span>
        </div>
        <div className="flex items-center gap-4">
          {user && (
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <span className="text-text-primary">{formatName(user.name)}</span>
              {/* <span>•</span> */}
              <Badge variant="outline" className={`${getRoleBadgeClass(user.role)} capitalize`}>
                {user.role}
              </Badge>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-text-secondary hover:text-text-primary hover:bg-surface-2"
          >
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
}
