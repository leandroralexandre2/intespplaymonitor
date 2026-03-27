import { useState, useEffect, useRef, useCallback } from 'react';
import { Clock, ChevronRight, ChevronLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { examQuestions, EXAM_TITLE } from '@/lib/examData';
import { getExamSettings } from '@/lib/examSettings';
import CameraPreview from './CameraPreview';
import PenaltyAlert from './PenaltyAlert';
import PenaltyTimeline from './PenaltyTimeline';
import { useProctoring } from '@/hooks/useProctoring';

interface ExamScreenProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  onFinish: (answers: Record<number, string>) => void;
  onCancelled: () => void;
}

const ExamScreen = ({ videoRef, onFinish, onCancelled }: ExamScreenProps) => {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(() => getExamSettings().durationSeconds);
  const [showTimeline, setShowTimeline] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const proctoring = useProctoring(videoRef, true);

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeLeft === 0 && !proctoring.isCancelled) {
      onFinish(answers);
    }
  }, [timeLeft, proctoring.isCancelled, answers, onFinish]);

  // Handle cancellation
  useEffect(() => {
    if (proctoring.isCancelled) {
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [proctoring.isCancelled]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const selectAnswer = useCallback((label: string) => {
    setAnswers(prev => ({ ...prev, [examQuestions[currentQ].id]: label }));
  }, [currentQ]);

  const question = examQuestions[currentQ];
  const selected = answers[question.id];
  const isLast = currentQ === examQuestions.length - 1;
  const allAnswered = examQuestions.every(q => answers[q.id]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-sm font-display font-bold text-card-foreground">{EXAM_TITLE}</h1>
            <p className="text-xs text-muted-foreground">
              Questão {currentQ + 1} de {examQuestions.length}
            </p>
          </div>
          <div className={`flex items-center gap-1.5 font-mono text-sm font-semibold px-3 py-1.5 rounded-full ${
            timeLeft <= 60 ? 'bg-destructive/15 text-destructive' : 'bg-secondary text-secondary-foreground'
          }`}>
            <Clock className="w-4 h-4" />
            {formatTime(timeLeft)}
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-0.5 bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentQ + 1) / examQuestions.length) * 100}%` }}
          />
        </div>
      </header>

      {/* Question */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-card rounded-xl border border-border p-6 space-y-6 animate-fade-in-up" key={question.id}>
          <p className="text-base font-medium text-card-foreground leading-relaxed">
            {question.text}
          </p>

          <div className="space-y-3">
            {question.options.map(opt => (
              <button
                key={opt.label}
                onClick={() => selectAnswer(opt.label)}
                className={`w-full text-left px-4 py-3.5 rounded-lg border-2 transition-all text-sm ${
                  selected === opt.label
                    ? 'border-primary bg-primary/10 text-foreground font-medium'
                    : 'border-border bg-background hover:border-primary/40 text-foreground'
                }`}
              >
                <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full mr-3 text-xs font-bold ${
                  selected === opt.label
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {opt.label}
                </span>
                {opt.text}
              </button>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-between pt-2">
            <Button
              variant="outline"
              onClick={() => setCurrentQ(prev => prev - 1)}
              disabled={currentQ === 0}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </Button>

            {isLast ? (
              <Button
                onClick={() => onFinish(answers)}
                disabled={!allAnswered}
                className="gap-1"
              >
                <Send className="w-4 h-4" /> Finalizar Prova
              </Button>
            ) : (
              <Button
                onClick={() => setCurrentQ(prev => prev + 1)}
                className="gap-1"
              >
                Próxima <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </main>

      {/* Floating camera */}
      <CameraPreview videoRef={videoRef} isFloating />

      {/* Penalty alerts */}
      {proctoring.showAlert && proctoring.currentAlertLevel && proctoring.lastInfraction && (
        <PenaltyAlert
          level={proctoring.currentAlertLevel}
          description={proctoring.lastInfraction.description}
          onDismiss={proctoring.dismissAlert}
          onViewDetails={proctoring.currentAlertLevel === 3 ? () => setShowTimeline(true) : undefined}
        />
      )}

      {showTimeline && <PenaltyTimeline onClose={() => { setShowTimeline(false); onCancelled(); }} />}
    </div>
  );
};

export default ExamScreen;
