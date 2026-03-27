import { useState, useRef, useCallback } from 'react';
import CheckInScreen from '@/components/CheckInScreen';
import ExamScreen from '@/components/ExamScreen';
import ExamReview from '@/components/ExamReview';
import { clearAllData } from '@/lib/indexeddb';
import { useNavigate } from 'react-router-dom';

type ExamPhase = 'checkin' | 'exam' | 'success' | 'cancelled';

const Exam = () => {
  const [phase, setPhase] = useState<ExamPhase>('checkin');
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();

  const handleFinish = useCallback((ans: Record<number, string>) => {
    setAnswers(ans);
    setPhase('success');
  }, []);

  const handleRestart = useCallback(async () => {
    await clearAllData();
    setAnswers({});
    navigate('/dashboard');
  }, [navigate]);

  return (
    <>
      <video
        ref={videoRef}
        autoPlay playsInline muted
        style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 1, height: 1 }}
      />

      {phase === 'checkin' && (
        <CheckInScreen
          videoRef={videoRef}
          onCameraReady={() => {}}
          onStartExam={() => setPhase('exam')}
        />
      )}

      {phase === 'exam' && (
        <ExamScreen
          videoRef={videoRef}
          onFinish={handleFinish}
          onCancelled={() => setPhase('cancelled')}
        />
      )}

      {(phase === 'success' || phase === 'cancelled') && (
        <ExamReview answers={answers} onRestart={handleRestart} />
      )}
    </>
  );
};

export default Exam;
