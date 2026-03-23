import React from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Users, 
  Globe, 
  Lock, 
  ExternalLink, 
  UserPlus, 
  RefreshCw, 
  LayoutDashboard, 
  Image as ImageIcon,
  ShieldCheck,
  Info
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import api from '../../lib/api';
import { cn } from '../../components/ui/Button';

interface Repository {
  id: number;
  name: string;
  description: string;
  private: boolean;
  html_url: string;
  collaborators: any[];
}

export default function AdminDashboard() {
  const [repos, setRepos] = React.useState<Repository[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isCreating, setIsCreating] = React.useState(false);
  const [newRepo, setNewRepo] = React.useState({ name: '', description: '', isPrivate: false });
  const [inviteUser, setInviteUser] = React.useState({ repoName: '', username: '' });

  const fetchRepos = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/repos');
      setRepos(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchRepos();
  }, []);

  const handleCreateRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await api.post('/admin/repos', newRepo);
      setNewRepo({ name: '', description: '', isPrivate: false });
      fetchRepos();
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleInvite = async (repoName: string) => {
    if (!inviteUser.username) return;
    try {
      await api.put(`/admin/repos/${repoName}/collaborators/${inviteUser.username}`);
      setInviteUser({ repoName: '', username: '' });
      fetchRepos();
      alert('Convite enviado com sucesso!');
    } catch (err) {
      console.error(err);
      alert('Erro ao enviar convite');
    }
  };

  return (
    <div className="space-y-10 animate-in">
      {/* Header with Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Painel do Administrador</h2>
          <p className="text-text-secondary mt-1">Gerencie seus repositórios de álbuns e colaboradores.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={fetchRepos}>
            <RefreshCw size={18} className={cn("mr-2", loading && "animate-spin")} />
            Sincronizar
          </Button>
          <Button onClick={() => document.getElementById('new-repo-modal')?.scrollIntoView({ behavior: 'smooth' })}>
            <Plus size={18} className="mr-2" />
            Novo Repositório
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="flex flex-col items-center justify-center py-10 border-dashed">
          <div className="w-12 h-12 rounded-full bg-brand/10 flex items-center justify-center text-brand mb-4">
             <ImageIcon size={24} />
          </div>
          <p className="text-2xl font-bold text-white">{repos.length}</p>
          <p className="text-sm text-text-muted mt-1">Repositórios de Fotos</p>
        </Card>
        <Card className="flex flex-col items-center justify-center py-10 border-dashed">
          <div className="w-12 h-12 rounded-full bg-status-info/10 flex items-center justify-center text-status-info mb-4">
             <Users size={24} />
          </div>
          <p className="text-2xl font-bold text-white">
            {repos.reduce((acc, curr) => acc + curr.collaborators.length, 0)}
          </p>
          <p className="text-sm text-text-muted mt-1">Colaboradores Totais</p>
        </Card>
      </div>

      {/* Repositories List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <LayoutDashboard size={20} className="text-brand" />
            Seus Álbuns
          </h3>
          
          {loading ? (
             <div className="space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-32 w-full glass-card animate-pulse" />)}
             </div>
          ) : repos.length === 0 ? (
             <div className="glass-card p-10 text-center text-text-muted">
                Nenhum repositório com o tópico <code>fotos-on-git</code> encontrado.
             </div>
          ) : repos.map((repo) => (
            <Card key={repo.id} className="group transition-all hover:border-brand/30">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-text-secondary group-hover:text-brand transition-colors">
                    {repo.private ? <Lock size={20} /> : <Globe size={20} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-lg">{repo.name}</h4>
                    <p className="text-xs text-text-muted">{repo.private ? 'Privado' : 'Público'}</p>
                  </div>
                </div>
                <a href={repo.html_url} target="_blank" rel="noreferrer" className="p-2 text-text-muted hover:text-white hover:bg-white/5 rounded-md transition-all">
                  <ExternalLink size={18} />
                </a>
              </div>
              
              <p className="text-sm text-text-secondary mb-6 line-clamp-2">
                {repo.description || 'Sem descrição.'}
              </p>

              <div className="pt-6 border-t border-white/5 flex flex-col gap-4">
                 <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-2">
                       <Users size={14} /> Colaboradores ({repo.collaborators.length})
                    </span>
                 </div>
                 <div className="flex -space-x-3 overflow-hidden mb-2">
                    {repo.collaborators.map((col: any) => (
                       <img 
                          key={col.id}
                          className="inline-block h-8 w-8 rounded-full ring-2 ring-neutral-bg2 bg-neutral-bg3"
                          src={col.avatar_url}
                          alt={col.login}
                          title={col.login}
                       />
                    ))}
                    <div className="h-8 w-8 rounded-full ring-2 ring-neutral-bg2 bg-brand/20 flex items-center justify-center text-brand text-[10px] font-bold">
                       +
                    </div>
                 </div>

                 <div className="flex gap-2">
                    <Input 
                       placeholder="GitHub Username" 
                       className="h-9 py-0"
                       value={inviteUser.repoName === repo.name ? inviteUser.username : ''}
                       onChange={(e) => setInviteUser({ repoName: repo.name, username: e.target.value })}
                    />
                    <Button 
                       size="sm" 
                       className="shrink-0" 
                       onClick={() => handleInvite(repo.name)}
                       disabled={inviteUser.repoName !== repo.name || !inviteUser.username}
                    >
                       <UserPlus size={16} />
                    </Button>
                 </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Creation Form */}
        <div id="new-repo-modal" className="space-y-6 lg:sticky lg:top-24 h-fit">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <Plus size={20} className="text-brand" />
            Novo Repositório
          </h3>
          <Card className="bg-brand/5 border-brand/20">
            <form onSubmit={handleCreateRepo} className="space-y-6">
              <Input 
                label="Nome do Repositório" 
                placeholder="ex: casamento-2024"
                value={newRepo.name}
                onChange={(e) => setNewRepo({ ...newRepo, name: e.target.value })}
                required
              />
              <Input 
                label="Descrição" 
                placeholder="Opcional..."
                value={newRepo.description}
                onChange={(e) => setNewRepo({ ...newRepo, description: e.target.value })}
              />
              
              <div className="flex flex-col gap-3">
                <label className="text-sm font-medium text-text-secondary ml-1">Visibilidade</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewRepo({ ...newRepo, isPrivate: false })}
                    className={cn(
                      "p-3 rounded-lg border text-sm font-semibold transition-all flex items-center justify-center gap-2",
                      !newRepo.isPrivate ? "bg-brand text-white border-brand shadow-glow" : "border-white/10 text-text-muted hover:bg-white/5"
                    )}
                  >
                    <Globe size={16} /> Público
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewRepo({ ...newRepo, isPrivate: true })}
                    className={cn(
                      "p-3 rounded-lg border text-sm font-semibold transition-all flex items-center justify-center gap-2",
                      newRepo.isPrivate ? "bg-brand text-white border-brand shadow-glow" : "border-white/10 text-text-muted hover:bg-white/5"
                    )}
                  >
                    <Lock size={16} /> Privado
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full mt-4" loading={isCreating}>
                Criar Repositório
              </Button>
            </form>
          </Card>

          <Card className="border-dashed flex items-start gap-4 p-5">
             <div className="bg-status-info/10 text-status-info p-2 rounded-lg shrink-0">
                <ShieldCheck size={20} />
             </div>
             <div>
                <p className="text-sm font-semibold text-white">Configuração Automática</p>
                <p className="text-xs text-text-muted leading-relaxed mt-1">
                   Ao criar um repositório por aqui, ele será automaticamente marcado com o tópico <code>fotos-on-git</code> e você será o proprietário administrativo.
                </p>
             </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
