import { useEffect, useState } from 'react';
import { Clock, AlertTriangle, Smartphone, Eye, EyeOff, MonitorOff } from 'lucide-react';
import { getInfractions, type InfractionLog } from '@/lib/indexeddb';
import { Button } from '@/components/ui/button';

interface PenaltyTimelineProps {
  onClose: () => void;
}

const typeIcons: Record<string, React.ReactNode> = {
  tab_switch: <MonitorOff className="w-4 h-4" />,
  no_face: <EyeOff className="w-4 h-4" />,
  head_pose: <Eye className="w-4 h-4" />,
  cell_phone: <Smartphone className="w-4 h-4" />,
  camera_off: <AlertTriangle className="w-4 h-4" />,
};

const levelColors: Record<number, string> = {
  1: 'border-warning bg-warning/10 text-warning',
  2: 'border-critical bg-critical/10 text-critical',
  3: 'border-destructive bg-destructive/10 text-destructive',
};

const levelLabels: Record<number, string> = {
  1: 'Aviso',
  2: 'Alerta Crítico',
  3: 'Cancelamento',
};

const PenaltyTimeline = ({ onClose }: PenaltyTimelineProps) => {
  const [logs, setLogs] = useState<InfractionLog[]>([]);

  useEffect(() => {
    getInfractions().then(setLogs);
  }, []);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl">
        <div className="p-5 border-b border-border">
          <h3 className="text-lg font-display font-bold text-card-foreground">
            Histórico de Infrações
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Registro detalhado de todas as ocorrências durante a prova.
          </p>
        </div>

        <div className="p-5 space-y-4">
          {logs.map((log, i) => (
            <div
              key={log.id ?? i}
              className={`relative border-l-4 rounded-lg p-4 space-y-3 animate-slide-in ${levelColors[log.penaltyLevel]}`}
              style={{ animationDelay: `${i * 150}ms` }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {typeIcons[log.type]}
                  <span className="text-xs font-semibold uppercase">
                    {levelLabels[log.penaltyLevel]}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {new Date(log.timestamp).toLocaleTimeString('pt-BR')}
                </div>
              </div>
              <p className="text-sm text-card-foreground">{log.description}</p>
              {log.frameCapture && (
                <img
                  src={log.frameCapture}
                  alt={`Captura da infração ${i + 1}`}
                  className="w-full rounded-md border border-border"
                />
              )}
            </div>
          ))}

          {logs.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">
              Nenhuma infração registrada.
            </p>
          )}
        </div>

        <div className="p-5 border-t border-border">
          <Button variant="outline" onClick={onClose} className="w-full">
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PenaltyTimeline;
