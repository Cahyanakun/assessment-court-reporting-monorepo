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

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg tracking-tight text-foreground">
            Court Reporting
          </span>
        </div>
        <div className="flex items-center gap-4">
          {user && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{user.name}</span>
              <span>•</span>
              <Badge variant="outline" className={getRoleBadgeClass(user.role)}>
                {user.role}
              </Badge>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-muted-foreground hover:text-foreground"
          >
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
}
