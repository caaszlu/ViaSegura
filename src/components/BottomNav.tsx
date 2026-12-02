import { Map, AlertCircle, User, Settings, Phone, BarChart3 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import { useHaptic } from '@/hooks/use-haptic';
import { cn } from '@/lib/utils';

export const BottomNav = () => {
  const { isGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const haptic = useHaptic();
  
  const navItems = [
    { to: '/map', icon: Map, label: 'Mapa' },
    { to: '/dashboard', icon: BarChart3, label: 'Dados' },
    { to: '/report', icon: AlertCircle, label: 'Alertar', requiresAuth: true },
    { to: '/profile', icon: User, label: 'Perfil', requiresAuth: true },
    { to: '/settings', icon: Settings, label: 'Config', requiresAuth: true },
    { to: '/contacts', icon: Phone, label: 'Emergência', requiresAuth: true },
  ];

  const handleNavClick = (to: string) => {
    haptic.light();
    navigate(to);
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/98 backdrop-blur-xl border-t border-border/50 shadow-2xl safe-area-bottom">
      {/* Safe area para dispositivos com notch */}
      <div 
        className="w-full"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div className="flex items-center justify-around h-20 max-w-screen-xl mx-auto px-2">
          {navItems.map(({ to, icon: Icon, label, requiresAuth }) => {
            const active = isActive(to);
            
            // Hide auth-required items for guests
            if (requiresAuth && isGuest) {
              return (
                <div 
                  key={to}
                  className="flex flex-col items-center justify-center flex-1 h-full text-muted-foreground/30 cursor-not-allowed min-w-[44px] min-h-[44px]"
                >
                  <div className="p-2 rounded-xl mb-1">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-[10px] font-medium">{label}</span>
                </div>
              );
            }

            return (
              <button
                key={to}
                onClick={() => handleNavClick(to)}
                className={cn(
                  "flex flex-col items-center justify-center flex-1 h-full relative group min-w-[44px] min-h-[44px] touch-manipulation transition-all duration-200",
                  "active:scale-95 focus:outline-none",
                  active ? "text-primary" : "text-muted-foreground"
                )}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
              >
                {/* Indicador ativo */}
                {active && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-1 bg-primary rounded-b-full animate-fade-in shadow-lg" />
                )}
                
                {/* Background hover/active */}
                <div 
                  className={cn(
                    "absolute inset-0 rounded-2xl transition-all duration-200",
                    active 
                      ? "bg-primary/10" 
                      : "bg-transparent active:bg-primary/5"
                  )}
                />
                
                {/* Ícone */}
                <div className={cn(
                  "p-2 rounded-xl mb-1 relative z-10 transition-all duration-200",
                  active && "bg-primary/15 scale-110"
                )}>
                  <Icon className={cn(
                    "h-6 w-6 transition-transform duration-200",
                    active && "scale-110"
                  )} />
                </div>
                
                {/* Label */}
                <span className={cn(
                  "text-[10px] font-bold relative z-10 transition-all duration-200",
                  active && "scale-105"
                )}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
