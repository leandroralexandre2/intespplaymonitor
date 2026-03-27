import { AlertTriangle, XOctagon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PenaltyAlertProps {
  level: 1 | 2 | 3;
  description: string;
  onDismiss: () => void;
  onViewDetails?: () => void;
}

const PenaltyAlert = ({ level, description, onDismiss, onViewDetails }: PenaltyAlertProps) => {
  if (level === 3) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/60 backdrop-blur-sm">
        <div className="bg-card border-2 border-destructive rounded-xl p-6 max-w-md w-full mx-4 space-y-4 animate-fade-in-up shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-destructive/15 flex items-center justify-center">
              <XOctagon className="w-7 h-7 text-destructive" />
            </div>
            <div>
              <h3 className="text-lg font-display font-bold text-destructive">Prova Cancelada</h3>
              <p className="text-xs text-muted-foreground">3ª infração registrada — nota zero atribuída</p>
            </div>
          </div>
          <p className="text-sm text-card-foreground">{description}</p>
          <div className="penalty-alert-cancel text-xs text-destructive">
            Sua prova foi cancelada automaticamente por exceder o limite de infrações permitidas. Esta ocorrência será registrada no sistema acadêmico.
          </div>
          {onViewDetails && (
            <Button variant="outline" onClick={onViewDetails} className="w-full border-destructive text-destructive hover:bg-destructive/10">
              Ver detalhes da penalidade
            </Button>
          )}
        </div>
      </div>
    );
  }

  const isWarning = level === 1;

  return (
    <div className="fixed top-4 right-4 z-[60] max-w-sm animate-slide-in">
      <div className={isWarning ? 'penalty-alert-warning' : 'penalty-alert-critical'}>
        <div className="flex items-start gap-3">
          <AlertTriangle className={`w-5 h-5 mt-0.5 ${isWarning ? 'text-warning' : 'text-critical'}`} />
          <div className="flex-1 space-y-1">
            <h4 className={`text-sm font-semibold ${isWarning ? 'text-warning' : 'text-critical'}`}>
              {isWarning ? 'Atenção — 1ª Infração' : 'Alerta Crítico — 2ª Infração'}
            </h4>
            <p className="text-xs text-card-foreground">{description}</p>
            {level === 2 && (
              <p className="text-xs font-semibold text-critical">
                A próxima ocorrência resultará em nota zero.
              </p>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onDismiss}
              className="mt-1 h-7 text-xs"
            >
              Entendi
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PenaltyAlert;
