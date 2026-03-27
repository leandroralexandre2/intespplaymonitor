import { useState, useEffect, useCallback, useRef } from 'react';
import { Camera, Shield, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCamera } from '@/hooks/useCamera';
import { useAIModels } from '@/hooks/useAIModels';
import { saveCheckinPhoto, captureFrame, clearAllData } from '@/lib/indexeddb';
import AILoadingScreen from './AILoadingScreen';
import CameraPreview from './CameraPreview';

interface CheckInScreenProps {
  onStartExam: (videoRef: React.RefObject<HTMLVideoElement>) => void;
}

const CheckInScreen = ({ onStartExam }: CheckInScreenProps) => {
  const { videoRef, isActive, error, start } = useCamera();
  const { status: aiStatus, loadingMessage, loadModels, detectFaces } = useAIModels();
  const [faceValid, setFaceValid] = useState(false);
  const [photoSaved, setPhotoSaved] = useState(false);
  const [step, setStep] = useState<'permissions' | 'loading' | 'validate' | 'ready'>('permissions');
  const validationInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const requestCamera = useCallback(async () => {
    await clearAllData();
    await start();
    setStep('loading');
    await loadModels();
    setStep('validate');
  }, [start, loadModels]);

  // Face validation loop
  useEffect(() => {
    if (step !== 'validate' || !isActive) return;

    validationInterval.current = setInterval(async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) return;
      const faces = await detectFaces(videoRef.current);
      const valid = faces.length === 1;
      setFaceValid(valid);

      if (valid && !photoSaved) {
        const photo = captureFrame(videoRef.current);
        await saveCheckinPhoto(photo);
        setPhotoSaved(true);
        setStep('ready');
      }
    }, 1000);

    return () => {
      if (validationInterval.current) clearInterval(validationInterval.current);
    };
  }, [step, isActive, videoRef, detectFaces, photoSaved]);

  if (step === 'loading' && aiStatus === 'loading') {
    return <AILoadingScreen message={loadingMessage} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg space-y-6 animate-fade-in-up">
        {/* Logo */}
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-display font-bold gradient-text">ConfenPlay</h1>
          <p className="text-sm text-muted-foreground">Ambiente Virtual de Aprendizagem</p>
        </div>

        {/* Card */}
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
              {error && (
                <div className="penalty-alert-cancel text-sm text-destructive">
                  {error}
                </div>
              )}
              <Button onClick={requestCamera} className="w-full gap-2">
                <Camera className="w-4 h-4" />
                Permitir acesso à câmera
              </Button>
            </div>
          )}

          {(step === 'validate' || step === 'ready') && (
            <div className="space-y-4">
              {/* Camera feed with face overlay */}
              <div className="relative aspect-[4/3] bg-muted rounded-lg overflow-hidden">
                <CameraPreview videoRef={videoRef} isFloating={false} />
                {/* Face circle overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className={`face-overlay-circle w-48 h-48 ${faceValid ? 'valid' : ''}`}
                  />
                </div>
                {/* Status badge */}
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
                  {/* Warnings */}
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

                  <Button
                    onClick={() => onStartExam(videoRef)}
                    className="w-full gap-2 text-base py-5"
                  >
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
