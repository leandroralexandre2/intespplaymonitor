import { useState } from 'react';
import { CheckCircle2, Eye, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { examQuestions } from '@/lib/examData';

interface ExamReviewProps {
  answers: Record<number, string>;
  onRestart: () => void;
}

const ExamReview = ({ answers, onRestart }: ExamReviewProps) => {
  const [showReview, setShowReview] = useState(false);

  const correctCount = examQuestions.filter(q => answers[q.id] === q.correctAnswer).length;
  const score = Math.round((correctCount / examQuestions.length) * 100);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6 animate-fade-in-up">
        {!showReview ? (
          <div className="bg-card rounded-xl border border-border p-8 text-center space-y-5 shadow-lg">
            <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-card-foreground">
                Prova Finalizada!
              </h1>
              <p className="text-muted-foreground mt-1">
                Você acertou {correctCount} de {examQuestions.length} questões ({score}%)
              </p>
            </div>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => setShowReview(true)} className="gap-2">
                <Eye className="w-4 h-4" /> Revisar Prova
              </Button>
              <Button variant="outline" onClick={onRestart} className="gap-2">
                <RotateCcw className="w-4 h-4" /> Nova Prova
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-display font-bold text-foreground">Revisão da Prova</h2>
              <Button variant="outline" size="sm" onClick={onRestart} className="gap-1">
                <RotateCcw className="w-3.5 h-3.5" /> Nova Prova
              </Button>
            </div>

            {examQuestions.map((q, i) => {
              const userAnswer = answers[q.id];
              const isCorrect = userAnswer === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  className="bg-card rounded-xl border border-border p-5 space-y-4 animate-slide-in"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <p className="text-sm font-medium text-card-foreground">
                    <span className="text-muted-foreground mr-1">Q{q.id}.</span>
                    {q.text}
                  </p>

                  <div className="space-y-2">
                    {q.options.map(opt => {
                      const isSelected = userAnswer === opt.label;
                      const isAnswer = opt.label === q.correctAnswer;

                      let style = 'border-border bg-background text-foreground';
                      if (isAnswer) style = 'border-primary bg-primary/10 text-foreground';
                      else if (isSelected && !isCorrect) style = 'border-destructive bg-destructive/10 text-foreground';

                      return (
                        <div
                          key={opt.label}
                          className={`px-4 py-2.5 rounded-lg border-2 text-sm flex items-center ${style}`}
                        >
                          <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full mr-3 text-xs font-bold ${
                            isAnswer ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                          }`}>
                            {opt.label}
                          </span>
                          {opt.text}
                          {isAnswer && <CheckCircle2 className="w-4 h-4 text-primary ml-auto" />}
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-secondary rounded-lg p-3">
                    <p className="text-xs font-semibold text-secondary-foreground mb-1">Explicação:</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamReview;
