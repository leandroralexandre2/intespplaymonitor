import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authenticate, storeUser } from '@/lib/auth';
import ThemeToggle from '@/components/ThemeToggle';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = authenticate(email, password);
    if (!user) { setError('Credenciais inválidas.'); return; }
    storeUser(user);
    navigate(user.role === 'admin' ? '/admin' : '/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute top-4 right-4"><ThemeToggle /></div>
      <div className="w-full max-w-sm space-y-6 animate-fade-in-up">
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-display font-bold gradient-text">ConfenPlay</h1>
          <p className="text-sm text-muted-foreground">Ambiente Virtual de Aprendizagem</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border p-6 shadow-lg space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-display font-semibold text-card-foreground">Entrar</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">E-mail</label>
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Senha</label>
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••" required />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full gap-2">
            <LogIn className="w-4 h-4" /> Entrar
          </Button>

          <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t border-border">
            <p><strong>Aluno:</strong> aluno@confenplay.com / 123456</p>
            <p><strong>Admin:</strong> admin@confenplay.com / admin123</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
