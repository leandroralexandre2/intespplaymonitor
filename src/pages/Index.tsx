import { useState, useRef } from 'react';
import CheckInScreen from '@/components/CheckInScreen';
import ExamScreen from '@/components/ExamScreen';
import ExamReview from '@/components/ExamReview';
import { clearAllData } from '@/lib/indexeddb';

type AppPhase = 'checkin' | 'exam' | 'success' | 'cancelled';

const Index = () => {
  const [phase, setPhase] = useState<AppPhase>('checkin');
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const videoRef = useRef<HTMLVideoElement>(null);
  const sharedVideoRef = useRef<React.RefObject<HTMLVideoElement> | null>(null);

  const handleStartExam = (vRef: React.RefObject<HTMLVideoElement>) => {
    sharedVideoRef.current = vRef;
    setPhase('exam');
  };

  const handleFinish = (ans: Record<number, string>) => {
    setAnswers(ans);
    setPhase('success');
  };

  const handleRestart = async () => {
    await clearAllData();
    setAnswers({});
    setPhase('checkin');
  };

  if (phase === 'checkin') {
    return <CheckInScreen onStartExam={handleStartExam} />;
  }

  if (phase === 'exam' && sharedVideoRef.current) {
    return (
      <ExamScreen
        videoRef={sharedVideoRef.current}
        onFinish={handleFinish}
        onCancelled={() => setPhase('cancelled')}
      />
    );
  }

  if (phase === 'success' || phase === 'cancelled') {
    return <ExamReview answers={answers} onRestart={handleRestart} />;
  }

  return null;
};

export default Index;
