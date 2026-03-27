import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Settings, Clock, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getStoredUser } from '@/lib/auth';
import { getExamSettings, saveExamSettings } from '@/lib/examSettings';
import ThemeToggle from '@/components/ThemeToggle';
import { toast } from 'sonner';

const Admin = () => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [minutes, setMinutes] = useState(10);
  const [maxInfractions, setMaxInfractions] = useState(3);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    const s = getExamSettings();
    setMinutes(Math.round(s.durationSeconds / 60));
    setMaxInfractions(s.maxInfractions);
  }, [user, navigate]);

  const handleSave = () => {
    saveExamSettings({ durationSeconds: minutes * 60, maxInfractions });
    toast.success('Configurações salvas com sucesso!');
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-sm font-display font-bold text-card-foreground">Painel Administrativo</h1>
              <p className="text-xs text-muted-foreground">Configurações da prova</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-card rounded-xl border border-border p-6 space-y-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-display font-semibold text-card-foreground">Configurações da Prova</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                Duração da prova (minutos)
              </label>
              <Input
                type="number"
                min={1}
                max={180}
                value={minutes}
                onChange={e => setMinutes(Number(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">Tempo total que o aluno terá para responder ({minutes * 60} segundos).</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                Máximo de infrações antes do cancelamento
              </label>
              <Input
                type="number"
                min={1}
                max={10}
                value={maxInfractions}
                onChange={e => setMaxInfractions(Number(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">Após {maxInfractions} infração(ões), a prova será cancelada automaticamente.</p>
            </div>
          </div>

          <Button onClick={handleSave} className="w-full gap-2">
            <Save className="w-4 h-4" /> Salvar Configurações
          </Button>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 space-y-3 shadow-sm">
          <h3 className="text-sm font-display font-semibold text-card-foreground">Credenciais de teste</h3>
          <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>Aluno:</strong> aluno@confenplay.com / 123456</p>
            <p><strong>Admin:</strong> admin@confenplay.com / admin123</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Admin;
