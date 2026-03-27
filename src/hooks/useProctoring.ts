import { useRef, useCallback, useState, useEffect } from 'react';
import { type InfractionLog, saveInfraction, captureFrame } from '@/lib/indexeddb';
import { MAX_INFRACTIONS } from '@/lib/examData';
import { useAIModels } from './useAIModels';

export type InfractionType = InfractionLog['type'];

interface ProctoringState {
  infractionCount: number;
  lastInfraction: InfractionLog | null;
  isCancelled: boolean;
  showAlert: boolean;
  currentAlertLevel: 1 | 2 | 3 | null;
}

export function useProctoring(videoRef: React.RefObject<HTMLVideoElement>, isExamActive: boolean) {
  const { detectFaces, detectObjects, isHeadTurned } = useAIModels();
  const [state, setState] = useState<ProctoringState>({
    infractionCount: 0,
    lastInfraction: null,
    isCancelled: false,
    showAlert: false,
    currentAlertLevel: null,
  });

  const infractionCountRef = useRef(0);
  const noFaceTimerRef = useRef<number>(0);
  const headTurnTimerRef = useRef<number>(0);
  const noFaceTriggeredRef = useRef(false);
  const headTurnTriggeredRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const registerInfraction = useCallback(async (type: InfractionType, description: string) => {
    const currentCount = infractionCountRef.current + 1;
    infractionCountRef.current = currentCount;

    const level = Math.min(currentCount, 3) as 1 | 2 | 3;
    
    let frameCapture = '';
    if (videoRef.current) {
      frameCapture = captureFrame(videoRef.current);
    }

    const log: InfractionLog = {
      timestamp: Date.now(),
      type,
      description,
      frameCapture,
      penaltyLevel: level,
    };

    await saveInfraction(log);

    setState({
      infractionCount: currentCount,
      lastInfraction: log,
      isCancelled: currentCount >= MAX_INFRACTIONS,
      showAlert: true,
      currentAlertLevel: level,
    });
  }, [videoRef]);

  const dismissAlert = useCallback(() => {
    setState(prev => ({ ...prev, showAlert: false, currentAlertLevel: null }));
  }, []);

  // Tab switch detection
  useEffect(() => {
    if (!isExamActive || state.isCancelled) return;

    const onBlur = () => {
      if (infractionCountRef.current < MAX_INFRACTIONS) {
        registerInfraction('tab_switch', 'Troca de aba ou perda de foco da janela detectada.');
      }
    };

    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [isExamActive, state.isCancelled, registerInfraction]);

  // AI-based detection loop
  useEffect(() => {
    if (!isExamActive || state.isCancelled) return;

    const runDetection = async () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;

      // Face detection
      const faces = await detectFaces(video);
      if (faces.length === 0) {
        noFaceTimerRef.current += 1.5;
        if (noFaceTimerRef.current >= 5 && !noFaceTriggeredRef.current) {
          noFaceTriggeredRef.current = true;
          if (infractionCountRef.current < MAX_INFRACTIONS) {
            registerInfraction('no_face', 'Ausência de rosto detectada — aluno fora do campo de visão da câmera.');
          }
        }
      } else {
        noFaceTimerRef.current = 0;
        noFaceTriggeredRef.current = false;

        // Head pose check
        const detection = faces[0];
        if (detection.landmarks && isHeadTurned(detection.landmarks)) {
          headTurnTimerRef.current += 1.5;
          if (headTurnTimerRef.current >= 5 && !headTurnTriggeredRef.current) {
            headTurnTriggeredRef.current = true;
            if (infractionCountRef.current < MAX_INFRACTIONS) {
              registerInfraction('head_pose', 'Movimento suspeito — rosto virado para os lados detectado.');
            }
          }
        } else {
          headTurnTimerRef.current = 0;
          headTurnTriggeredRef.current = false;
        }
      }

      // Object detection (cell phone)
      const objects = await detectObjects(video);
      const cellPhone = objects.find(o => o.class === 'cell phone' && o.score > 0.5);
      if (cellPhone) {
        if (infractionCountRef.current < MAX_INFRACTIONS) {
          registerInfraction('cell_phone', 'Uso de celular detectado na imagem da câmera.');
        }
      }
    };

    intervalRef.current = setInterval(runDetection, 1500);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isExamActive, state.isCancelled, videoRef, detectFaces, detectObjects, isHeadTurned, registerInfraction]);

  return { ...state, dismissAlert };
}
