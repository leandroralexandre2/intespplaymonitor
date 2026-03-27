import { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, Shield, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { saveCheckinPhoto, captureFrame, clearAllData } from '@/lib/indexeddb';
import { aiModels } from '@/lib/aiModels';
import AILoadingScreen from './AILoadingScreen';
import CameraPreview from './CameraPreview';

interface CheckInScreenProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  onCameraReady: () => void;
  onStartExam: () => void;
}

const CheckInScreen = ({ videoRef, onCameraReady, onStartExam }: CheckInScreenProps) => {
  const [faceValid, setFaceValid] = useState(false);
  const [photoSaved, setPhotoSaved] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [step, setStep] = useState<'permissions' | 'loading' | 'validate' | 'ready'>('permissions');
  const validationInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const requestCamera = useCallback(async () => {
    try {
      await clearAllData();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setCameraError(null);
      onCameraReady();

      // Load AI models
      setStep('loading');
      setAiLoading(true);
      await aiModels.load((msg) => setLoadingMessage(msg));
      setAiLoading(false);
      setStep('validate');
    } catch (err) {
      console.error('Camera/AI error:', err);
      setCameraError('Câmera não disponível. Verifique as permissões.');
    }
  }, [videoRef, onCameraReady]);

  // Face validation loop
  useEffect(() => {
    if (step !== 'validate' || !cameraActive) return;

    validationInterval.current = setInterval(async () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;

      const faces = await aiModels.detectFaces(video);
      const valid = faces.length === 1;
      setFaceValid(valid);

      if (valid && !photoSaved) {
        const photo = captureFrame(video);
        await saveCheckinPhoto(photo);
        setPhotoSaved(true);
        setStep('ready');
      }
    }, 1000);

    return () => {
      if (validationInterval.current) clearInterval(validationInterval.current);
    };
  }, [step, cameraActive, videoRef, photoSaved]);

  if (step === 'loading' && aiLoading) {
    return <AILoadingScreen message={loadingMessage} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg space-y-6 animate-fade-in-up">
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-display font-bold gradient-text">ConfenPlay</h1>
          <p className="text-sm text-muted-foreground">Ambiente Virtual de Aprendizagem</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 shadow-lg space-y-5">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-display font-semibold text-card-foreground">
              Check-in — Reconhecimento Facial
            </h2>
          </div>

          {step === 'permissions' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Para iniciar a prova monitorada, precisamos acessar sua câmera para verificação de identidade.
              </p>
              {cameraError && (
                <div className="penalty-alert-cancel text-sm text-destructive">{cameraError}</div>
              )}
              <Button onClick={requestCamera} className="w-full gap-2">
                <Camera className="w-4 h-4" />
                Permitir acesso à câmera
              </Button>
            </div>
          )}

          {(step === 'validate' || step === 'ready') && (
            <div className="space-y-4">
              <div className="relative aspect-[4/3] bg-muted rounded-lg overflow-hidden">
                <CameraPreview videoRef={videoRef} isFloating={false} />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className={`face-overlay-circle w-48 h-48 ${faceValid ? 'valid' : ''}`} />
                </div>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
                  {faceValid ? (
                    <span className="flex items-center gap-1.5 bg-primary/90 text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Rosto detectado
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 bg-warning/90 text-warning-foreground text-xs font-semibold px-3 py-1.5 rounded-full">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Posicione seu rosto no círculo
                    </span>
                  )}
                </div>
              </div>

              {step === 'ready' && (
                <>
                  <div className="bg-secondary rounded-lg p-4 space-y-2">
                    <h3 className="text-sm font-semibold text-secondary-foreground flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-warning" />
                      Avisos de Monitoramento
                    </h3>
                    <ul className="text-xs text-muted-foreground space-y-1.5 list-disc list-inside">
                      <li>Sua webcam permanecerá ativa durante toda a prova.</li>
                      <li>Troca de aba ou janela resultará em penalidade.</li>
                      <li>Uso de celular será detectado automaticamente.</li>
                      <li>Ausentar-se da câmera por mais de 5 segundos gera infração.</li>
                      <li><strong>3 infrações cancelam a prova com nota zero.</strong></li>
                    </ul>
                  </div>
                  <Button onClick={onStartExam} className="w-full gap-2 text-base py-5">
                    <Shield className="w-5 h-5" />
                    Iniciar Prova
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckInScreen;
