import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Check, 
  ChevronRight, 
  Image as ImageIcon, 
  Upload, 
  ArrowRight,
  ExternalLink,
  Info
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import api from '../../lib/api';

interface Invitation {
  id: number;
  repository: {
    name: string;
    full_name: string;
    description: string;
    owner: { login: string };
  };
}

interface Repo {
  id: number;
  name: string;
  full_name: string;
  description: string;
}

export default function UserDashboard() {
  const [invitations, setInvitations] = React.useState<Invitation[]>([]);
  const [repos, setRepos] = React.useState<Repo[]>([]);
  const [loading, setLoading] = React.useState(true);
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, repoRes] = await Promise.all([
        api.get('/user/invitations'),
        api.get('/user/repos')
      ]);
      setInvitations(invRes.data);
      setRepos(repoRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const handleAccept = async (invitationId: number) => {
    try {
      await api.post(`/user/invitations/${invitationId}/accept`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Erro ao aceitar convite');
    }
  };

  return (
    <div className="space-y-8 animate-in max-w-5xl mx-auto">
      {/* Welcome Section */}
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold text-white tracking-tight">Suas Colaborações</h2>
        <p className="text-text-secondary">Explore e contribua com os álbuns compartilhados com você.</p>
      </div>

      {/* Pending Invitations Alert */}
      {invitations.length > 0 && (
        <div className="space-y-4">
           <h3 className="text-sm font-semibold text-status-warning flex items-center gap-2 uppercase tracking-widest pl-1">
              <Bell size={16} /> Convites Pendentes ({invitations.length})
           </h3>
           <div className="space-y-3">
              {invitations.map((inv) => (
                <Card key={inv.id} className="bg-status-warning/10 border-status-warning/30 hover:bg-status-warning/15 flex items-center justify-between p-5 py-3 h-auto">
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-lg bg-status-warning/20 flex items-center justify-center text-status-warning">
                        <ImageIcon size={20} />
                     </div>
                     <div>
                        <p className="font-bold text-white leading-none">{inv.repository.name}</p>
                        <p className="text-xs text-status-warning/80 mt-1">Convidado por {inv.repository.owner.login}</p>
                     </div>
                  </div>
                  <Button size="sm" onClick={() => handleAccept(inv.id)} className="bg-status-warning hover:bg-status-warning/90 border-0 h-9">
                    Aceitar Convite
                  </Button>
                </Card>
              ))}
           </div>
        </div>
      )}

      {/* Repository Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-text-muted flex items-center gap-2 uppercase tracking-widest pl-1">
           <ImageIcon size={16} /> Álbuns Disponíveis
        </h3>
        
        {loading ? (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1,2,3,4].map(i => <div key={i} className="h-40 w-full glass-card animate-pulse" />)}
           </div>
        ) : repos.length === 0 ? (
           <div className="glass-card p-12 text-center space-y-4">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto text-text-muted">
                 <Info size={32} />
              </div>
              <p className="text-text-secondary max-w-xs mx-auto">
                No momento, você não possui acesso a nenhum repositório do administrador.
              </p>
              <Button variant="secondary" onClick={fetchData} size="sm">
                 Tentar Novamente
              </Button>
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {repos.map((repo) => (
              <Card key={repo.id} className="group hover:border-brand/40 transition-all flex flex-col p-6 h-full border-white/5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-white text-xl group-hover:text-brand transition-colors">{repo.name}</h4>
                    <p className="text-xs text-text-muted mt-1 leading-relaxed line-clamp-2">
                       {repo.description || 'Este projeto de álbuns é mantido no GitHub v2.'}
                    </p>
                  </div>
                </div>

                <div className="mt-auto pt-6 flex gap-3">
                   <Button 
                      className="flex-1" 
                      onClick={() => navigate(`/gallery/${repo.full_name}`)}
                   >
                      Ver Galeria
                      <ChevronRight size={16} className="ml-1" />
                   </Button>
                   <Button 
                      variant="secondary" 
                      className="flex-1"
                      onClick={() => navigate(`/upload?target=${repo.full_name}`)}
                   >
                      <Upload size={16} className="mr-2" />
                      Upload
                   </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Guide Card */}
      <Card className="bg-brand/5 border-dashed border-brand/20 p-8 flex flex-col md:flex-row items-center gap-8 justify-between mt-12">
         <div className="space-y-2 text-center md:text-left">
            <h4 className="text-xl font-bold text-white">Como Funciona?</h4>
            <p className="text-sm text-text-secondary max-w-md">
               Seus arquivos são convertidos em commits e enviados diretamente para o repositório GitHub selecionado. Tudo é stateless e seguro.
            </p>
         </div>
         <Button variant="ghost" className="text-brand hover:text-brand-light flex items-center gap-2 group">
            Ver Wiki de Uso
            <ArrowRight size={18} className="translate-x-0 group-hover:translate-x-1 transition-transform" />
         </Button>
      </Card>
    </div>
  );
}
