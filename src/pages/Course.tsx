import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Shield, Lock, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getStoredUser } from '@/lib/auth';
import ThemeToggle from '@/components/ThemeToggle';
import { useEffect } from 'react';

const modules = [
  { id: 1, title: 'Introdução à Anatomia', status: 'done' },
  { id: 2, title: 'Sistema Cardiovascular', status: 'done' },
  { id: 3, title: 'Sistema Respiratório', status: 'done' },
  { id: 4, title: 'Prova Monitorada — Anatomia Humana', status: 'exam', isExam: true },
  { id: 5, title: 'Sistema Nervoso', status: 'locked' },
  { id: 6, title: 'Sistema Digestório', status: 'locked' },
];

const Course = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = getStoredUser();

  useEffect(() => {
    if (!user) navigate('/');
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-sm font-display font-bold text-card-foreground">Enfermagem</h1>
              <p className="text-xs text-muted-foreground">Anatomia Humana</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-3">
        {modules.map(mod => (
          <div
            key={mod.id}
            className={`bg-card rounded-xl border border-border p-4 flex items-center justify-between transition-all ${
              mod.status === 'locked' ? 'opacity-50' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                mod.isExam ? 'bg-primary/10' : mod.status === 'done' ? 'bg-green-500/10' : 'bg-muted'
              }`}>
                {mod.isExam ? <Shield className="w-5 h-5 text-primary" /> :
                 mod.status === 'done' ? <CheckCircle2 className="w-5 h-5 text-green-500" /> :
                 mod.status === 'locked' ? <Lock className="w-5 h-5 text-muted-foreground" /> :
                 <FileText className="w-5 h-5 text-muted-foreground" />}
              </div>
              <div>
                <p className="text-sm font-medium text-card-foreground">{mod.title}</p>
                <p className="text-xs text-muted-foreground">
                  {mod.isExam ? 'Prova monitorada com webcam' : mod.status === 'done' ? 'Concluído' : 'Bloqueado'}
                </p>
              </div>
            </div>

            {mod.isExam && (
              <Button onClick={() => navigate('/exam')} className="gap-1.5">
                <Shield className="w-4 h-4" /> Fazer Prova
              </Button>
            )}
          </div>
        ))}
      </main>
    </div>
  );
};

export default Course;
