import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import api from './lib/api';

// Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserDashboard from './pages/user/UserDashboard';
import GalleryViewer from './pages/user/GalleryViewer';

interface User {
  username: string;
  role: 'admin' | 'user';
}

export default function App() {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);
  const location = useLocation();

  React.useEffect(() => {
    // Check session
    api.get('/auth/me')
      .then(res => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-screen bg-neutral-bg1 flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-brand/20 border-t-brand animate-spin" />
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes Wrapper */}
        <Route 
          path="/*" 
          element={
            user ? (
              <AppShell userRole={user.role} username={user.username}>
                <Routes>
                  <Route path="/admin" element={user.role === 'admin' ? <AdminDashboard /> : <Navigate to="/user" />} />
                  <Route path="/user" element={<UserDashboard />} />
                  <Route path="/gallery" element={<GalleryViewer />} />
                  <Route path="/gallery/:owner/:repo/*" element={<GalleryViewer />} />
                  <Route path="/" element={<Navigate to={user.role === 'admin' ? '/admin' : '/user'} replace />} />
                </Routes>
              </AppShell>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
      </Routes>
    </AnimatePresence>
  );
}

function LoginPage() {
  const handleGithubLogin = () => {
    // Backend OAuth endpoint
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/auth/github`;
  };

  return (
    <div className="min-h-screen bg-neutral-bg1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-brand/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-brand/5 rounded-full blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="glass-card p-10 max-w-md w-full text-center relative z-10"
      >
        <div className="inline-flex w-20 h-20 rounded-2xl bg-brand mb-8 items-center justify-center shadow-glow">
          <svg className="w-10 h-10 text-white fill-current" viewBox="0 0 24 24">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold mb-3 text-white">Fotos<span className="text-brand">OnGit</span></h2>
        <p className="text-text-secondary mb-10 leading-relaxed">
          Gerencie seus álbuns de fotos diretamente em repositórios GitHub com segurança e sem custo de hospedagem.
        </p>
        
        <button
          onClick={handleGithubLogin}
          className="w-full h-12 bg-white text-black font-semibold rounded-xl hover:bg-white/90 transition-all active:scale-[0.98] flex items-center justify-center gap-3 shadow-[0_4px_20px_rgba(255,255,255,0.2)]"
        >
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.372.79 1.102.79 2.222v3.293c0 .317.22.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
          Conectar com GitHub
        </button>

        <p className="mt-8 text-xs text-text-muted">
          Ao entrar, você concorda com nossos termos e acesso estrito aos repositórios necessários.
        </p>
      </motion.div>
    </div>
  );
}
