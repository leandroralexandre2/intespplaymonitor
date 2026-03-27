import { useNavigate } from 'react-router-dom';
import { BookOpen, LogOut, GraduationCap, Clock, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getStoredUser, logout } from '@/lib/auth';
import ThemeToggle from '@/components/ThemeToggle';
import { useEffect } from 'react';

const courses = [
  {
    id: 'enfermagem',
    title: 'Enfermagem',
    subtitle: 'Anatomia Humana',
    description: 'Estudo das estruturas do corpo humano aplicado à prática de enfermagem.',
    icon: GraduationCap,
    modules: 12,
    hours: 60,
    students: 45,
    color: 'from-primary to-accent',
  },
  {
    id: 'farmacia',
    title: 'Farmácia',
    subtitle: 'Farmacologia Básica',
    description: 'Princípios fundamentais da ação dos medicamentos no organismo.',
    icon: BookOpen,
    modules: 10,
    hours: 48,
    students: 38,
    color: 'from-secondary to-muted',
    disabled: true,
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const user = getStoredUser();

  useEffect(() => {
    if (!user) navigate('/');
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-display font-bold gradient-text">ConfenPlay</h1>
            <p className="text-xs text-muted-foreground">Olá, {user.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={() => { logout(); navigate('/'); }} className="rounded-full">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <h2 className="text-xl font-display font-bold text-foreground mb-6">Meus Cursos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courses.map(course => (
            <button
              key={course.id}
              disabled={course.disabled}
              onClick={() => navigate(`/course/${course.id}`)}
              className={`text-left bg-card rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-all space-y-3 ${
                course.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary/40 cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <course.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-card-foreground">{course.title}</h3>
                  <p className="text-xs text-muted-foreground">{course.subtitle}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{course.description}</p>
              <div className="flex gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
                <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{course.modules} módulos</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{course.hours}h</span>
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{course.students} alunos</span>
              </div>
              {course.disabled && <span className="text-xs text-muted-foreground italic">Em breve</span>}
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
