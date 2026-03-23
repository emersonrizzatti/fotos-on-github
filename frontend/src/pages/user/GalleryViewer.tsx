import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  Folder, 
  Image as ImageIcon, 
  ChevronRight, 
  Download, 
  Share2, 
  ChevronLeft,
  Search,
  Grid,
  List as ListIcon,
  Info
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import api from '../../lib/api';

interface TreeItem {
  path: string;
  type: 'tree' | 'blob';
  sha: string;
  size?: number;
}

export default function GalleryViewer() {
  const { owner, repo } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [tree, setTree] = React.useState<TreeItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [filter, setFilter] = React.useState('');
  
  // Current folder tracking
  const searchParams = new URLSearchParams(location.search);
  const currentPath = searchParams.get('path') || '';

  const fetchData = async () => {
    if (!owner || !repo) return;
    setLoading(true);
    try {
      const res = await api.get(`/gallery/${owner}/${repo}/tree`);
      setTree(res.data.tree);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, [owner, repo]);

  const itemsInCurrentPath = React.useMemo(() => {
    return tree.filter(item => {
      const parent = item.path.substring(0, item.path.lastIndexOf('/'));
      return parent === currentPath;
    });
  }, [tree, currentPath]);

  const images = itemsInCurrentPath.filter(item => 
    item.type === 'blob' && /\.(jpg|jpeg|png|gif|webp)$/i.test(item.path)
  );

  const folders = itemsInCurrentPath.filter(item => 
    item.type === 'tree'
  );

  const handleFolderClick = (path: string) => {
    navigate(`?path=${path}`);
  };

  const handleBack = () => {
    if (!currentPath) return navigate(-1);
    const parent = currentPath.substring(0, currentPath.lastIndexOf('/'));
    navigate(`?path=${parent}`);
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    alert('Link copiado para a área de transferência! Verifique se o repositório é público ou privado para garantir o acesso de terceiros.');
  };

  return (
    <div className="space-y-8 animate-in max-w-7xl mx-auto">
      {/* Search and Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
           {currentPath && (
             <Button variant="ghost" size="sm" onClick={handleBack} className="p-2 h-10 w-10 min-w-0 rounded-full">
                <ChevronLeft size={20} />
             </Button>
           )}
           <div>
              <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                 <ImageIcon className="text-brand" size={24} />
                 {repo || 'Selecione um Álbun'}
              </h2>
              <div className="flex items-center gap-2 mt-1 text-xs text-text-muted font-medium bg-white/5 px-2 py-1 rounded-md w-fit">
                 <span>{owner || '...'}</span>
                 <ChevronRight size={12} />
                 <span className="text-white">{currentPath || 'Raiz'}</span>
              </div>
           </div>
        </div>
        
        <div className="flex items-center gap-3">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
              <Input 
                placeholder="Filtrar nesta pasta..." 
                className="pl-10 h-10 w-64 bg-white/5 border-white/5 focus:bg-white/10" 
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
           </div>
           <Button variant="secondary" onClick={handleShare}>
              <Share2 size={18} className="mr-2" />
              Compartilhar Link
           </Button>
        </div>
      </div>

      {!tree.length && !loading ? (
        <div className="glass-card p-20 text-center space-y-4 border-dashed border-white/10 bg-white/5">
           <ImageIcon size={48} className="mx-auto text-white/10" />
           <p className="text-text-muted">Selecione um repositório para visualizar os arquivos.</p>
           <Button variant="secondary" onClick={() => navigate('/user')}>Ir para Dashboard</Button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
           {[1,2,3,4,5,6].map(i => <div key={i} className="aspect-square glass-card animate-pulse rounded-2xl" />)}
        </div>
      ) : (
        <div className="space-y-10">
           {/* Folders List */}
           {folders.length > 0 && (
             <div className="space-y-4">
                <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Pastas ({folders.length})</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                   {folders.map(folder => (
                      <Card 
                        key={folder.sha} 
                        className="p-4 flex items-center gap-4 group cursor-pointer hover:bg-white/10 transition-all border-white/5 h-auto"
                        onClick={() => handleFolderClick(folder.path)}
                      >
                         <div className="w-10 h-10 bg-brand/10 text-brand rounded-lg flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                            <Folder size={20} />
                         </div>
                         <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{folder.path.split('/').pop()}</p>
                            <p className="text-[10px] text-text-muted font-medium uppercase mt-1">Subdiretório</p>
                         </div>
                      </Card>
                   ))}
                </div>
             </div>
           )}

           {/* Images Grid */}
           <div className="space-y-4">
              <div className="flex items-center justify-between pl-1">
                 <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest">Fotografias ({images.length})</h4>
                 <div className="flex items-center gap-2 bg-white/5 p-1 rounded-lg">
                    <button className="p-1 px-2 bg-white/10 text-white rounded-md flex items-center gap-1.5 text-[10px] font-bold uppercase transition-colors">
                       <Grid size={12} /> Grade
                    </button>
                    <button className="p-1 px-2 text-text-muted rounded-md flex items-center gap-1.5 text-[10px] font-bold uppercase hover:text-white transition-colors">
                       <ListIcon size={12} /> Lista
                    </button>
                 </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                 {images.map(image => (
                   <div key={image.sha} className="group relative aspect-square glass-card overflow-hidden hover:ring-2 hover:ring-brand hover:border-brand/40 transition-all cursor-pointer bg-neutral-bg2 rounded-2xl p-0 h-auto">
                      <img 
                        src={`https://raw.githubusercontent.com/${owner}/${repo}/main/${image.path}`} 
                        alt={image.path}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                         <p className="text-white font-semibold text-xs truncate mb-2">{image.path.split('/').pop()}</p>
                         <div className="flex gap-2">
                            <Button size="sm" variant="secondary" className="flex-1 h-8 bg-black/40 backdrop-blur-md border-white/10 text-[10px] font-bold uppercase py-0" onClick={(e) => { e.stopPropagation(); window.open(`https://raw.githubusercontent.com/${owner}/${repo}/main/${image.path}?download=1`); }}>
                               <Download size={14} className="mr-1.5" /> Salvar
                            </Button>
                         </div>
                      </div>
                   </div>
                 ))}
                 
                 {images.length === 0 && folders.length === 0 && (
                    <div className="col-span-full border-2 border-dashed border-white/5 p-20 rounded-3xl flex flex-col items-center gap-4">
                       <Info size={40} className="text-white/5" />
                       <p className="text-text-muted text-sm">Esta pasta parece estar vazia.</p>
                    </div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
