import { useRef, useCallback, useState, useEffect } from 'react';
import { type InfractionLog, saveInfraction, captureFrame } from '@/lib/indexeddb';
import { getExamSettings } from '@/lib/examSettings';
import { aiModels } from '@/lib/aiModels';

export type InfractionType = InfractionLog['type'];

interface ProctoringState {
  infractionCount: number;
  lastInfraction: InfractionLog | null;
  isCancelled: boolean;
  showAlert: boolean;
  currentAlertLevel: 1 | 2 | 3 | null;
}

export function useProctoring(videoRef: React.RefObject<HTMLVideoElement>, isExamActive: boolean) {
  const MAX_INFRACTIONS = getExamSettings().maxInfractions;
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
  const cellPhoneCooldownRef = useRef(false);
  const tabSwitchCountRef = useRef(0);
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
    console.log(`[Proctoring] INFRACTION #${currentCount}: ${type} — ${description}`);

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

  // Tab switch / blur detection (single handler to avoid duplicates)
  useEffect(() => {
    if (!isExamActive || state.isCancelled) return;

    let lastBlurTime = 0;

    const handleTabSwitch = () => {
      const now = Date.now();
      // Debounce: ignore if less than 2s since last trigger
      if (now - lastBlurTime < 2000) return;
      lastBlurTime = now;

      if (infractionCountRef.current < MAX_INFRACTIONS) {
        tabSwitchCountRef.current += 1;
        registerInfraction(
          'tab_switch',
          `Troca de aba ou perda de foco detectada (${tabSwitchCountRef.current}x).`
        );
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) handleTabSwitch();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', handleTabSwitch);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', handleTabSwitch);
    };
  }, [isExamActive, state.isCancelled, registerInfraction]);

  // AI-based detection loop
  useEffect(() => {
    if (!isExamActive || state.isCancelled || !aiModels.isReady()) {
      console.log('[Proctoring] Detection loop not starting:', { isExamActive, isCancelled: state.isCancelled, aiReady: aiModels.isReady() });
      return;
    }

    console.log('[Proctoring] Starting AI detection loop');

    const runDetection = async () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;

      // Face detection
      const faces = await aiModels.detectFaces(video);
      if (faces.length === 0) {
        noFaceTimerRef.current += 1.5;
        headTurnTimerRef.current = 0;
        headTurnTriggeredRef.current = false;
        if (noFaceTimerRef.current >= 5 && !noFaceTriggeredRef.current) {
          noFaceTriggeredRef.current = true;
          if (infractionCountRef.current < MAX_INFRACTIONS) {
            registerInfraction('no_face', 'Ausência de rosto detectada — aluno fora do campo de visão da câmera.');
          }
        }
      } else {
        noFaceTimerRef.current = 0;
        noFaceTriggeredRef.current = false;

        const detection = faces[0];
        if (detection.landmarks && aiModels.isHeadTurned(detection.landmarks)) {
          headTurnTimerRef.current += 1.5;
          if (headTurnTimerRef.current >= 4 && !headTurnTriggeredRef.current) {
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

      // Object detection (cell phone) with cooldown
      if (!cellPhoneCooldownRef.current) {
        const objects = await aiModels.detectObjects(video);
        const cellPhone = objects.find(o => o.class === 'cell phone' && o.score > 0.35);
        if (cellPhone) {
          if (infractionCountRef.current < MAX_INFRACTIONS) {
            registerInfraction('cell_phone', `Uso de celular detectado na imagem da câmera (${(cellPhone.score * 100).toFixed(0)}% confiança).`);
            cellPhoneCooldownRef.current = true;
            setTimeout(() => { cellPhoneCooldownRef.current = false; }, 10000);
          }
        }
      }
    };

    intervalRef.current = setInterval(runDetection, 1500);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isExamActive, state.isCancelled, videoRef, registerInfraction]);

  return { ...state, dismissAlert };
}
