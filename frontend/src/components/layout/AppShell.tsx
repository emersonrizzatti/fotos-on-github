import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { cn } from '../ui/Button';
import { 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  Image as ImageIcon, 
  Upload, 
  ShieldCheck,
  Menu,
  X 
} from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
  userRole?: 'admin' | 'user';
  username?: string;
}

export function AppShell({ children, userRole, username }: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  
  const navItems = [
    { 
      label: 'Dashboard', 
      icon: LayoutDashboard, 
      path: userRole === 'admin' ? '/admin' : '/user',
      show: true 
    },
    { 
      label: 'Galeria', 
      icon: ImageIcon, 
      path: '/gallery',
      show: true 
    },
    { 
      label: 'Admin Panel', 
      icon: ShieldCheck, 
      path: '/admin', 
      show: userRole === 'admin' 
    },
    { 
      label: 'Upload', 
      icon: Upload, 
      path: '/upload', 
      show: userRole === 'user' 
    },
    { 
      label: 'Configurações', 
      icon: Settings, 
      path: '/settings',
      show: true
    },
  ];

  return (
    <div className="flex h-screen bg-neutral-bg1 transition-colors selection:bg-brand/30">
      {/* Mobile Backdrop */}
      {!isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(true)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "glass-panel fixed lg:sticky top-0 left-0 h-full z-50 transition-all duration-300",
          isSidebarOpen ? "w-64" : "w-20 -translate-x-full lg:translate-x-0"
        )}
      >
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center shadow-glow">
              <ImageIcon className="text-white w-5 h-5" />
            </div>
            {isSidebarOpen && (
              <span className="font-bold text-lg tracking-tight text-white animate-in">
                Fotos<span className="text-brand">OnGit</span>
              </span>
            )}
          </div>
          <button 
            className="lg:hidden p-2 text-text-secondary hover:text-white"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.filter(item => item.show).map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group",
                isActive 
                  ? "bg-brand/15 text-brand border border-brand/20 shadow-[0_0_15px_rgba(130,81,238,0.1)]" 
                  : "text-text-secondary hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon size={20} className={cn("shrink-0 transition-all")} />
              {isSidebarOpen && (
                <span className="text-sm font-medium animate-in">{item.label}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 w-full p-6 border-t border-white/5 bg-black/20">
           {isSidebarOpen && (
            <div className="flex items-center gap-3 mb-4 animate-in">
               <div className="w-10 h-10 rounded-full bg-neutral-bg2 border border-white/10 flex items-center justify-center p-0.5">
                  <img src={`https://github.com/${username || 'avatar'}.png`} alt="avatar" className="rounded-full w-full h-full object-cover" />
               </div>
               <div className="flex flex-col min-w-0">
                  <p className="text-sm font-semibold truncate text-white">{username || 'Usuário'}</p>
                  <p className="text-xs text-text-muted capitalize">{userRole || 'Visitante'}</p>
               </div>
            </div>
           )}
           <button className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-text-muted hover:text-status-error hover:bg-status-error/5 transition-all group">
              <LogOut size={20} />
              {isSidebarOpen && <span className="text-sm font-medium animate-in">Sair</span>}
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-neutral-bg1">
        <header className="h-16 h-safe-top border-b border-white/5 px-6 flex items-center justify-between glass sticky top-0 z-30">
          <button 
            className="p-2 -ml-2 text-text-secondary hover:text-white lg:hidden"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          
          <div className="flex-1 px-4 lg:px-0">
             <h1 className="text-lg font-semibold truncate">{navItems.find(i => window.location.pathname.startsWith(i.path))?.label || 'Início'}</h1>
          </div>

          <div className="flex items-center gap-4">
             {/* Dynamic header content */}
          </div>
        </header>

        <div className="p-6 lg:p-10 max-w-7xl mx-auto min-h-[calc(100vh-64px)] animate-in">
           {children}
        </div>
      </main>
    </div>
  );
}
