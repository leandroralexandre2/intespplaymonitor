import { Shield, Loader2 } from 'lucide-react';

interface AILoadingScreenProps {
  message: string;
}

const AILoadingScreen = ({ message }: AILoadingScreenProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6 animate-fade-in-up">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="w-12 h-12 text-primary" />
          </div>
          <div className="absolute inset-0 rounded-full border-2 border-primary/30 pulse-ring" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-display font-bold text-foreground">
            Iniciando sistema de segurança...
          </h2>
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">{message}</span>
          </div>
        </div>
        <div className="w-64 h-1.5 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full animate-pulse" style={{ width: '60%' }} />
        </div>
      </div>
    </div>
  );
};

export default AILoadingScreen;
