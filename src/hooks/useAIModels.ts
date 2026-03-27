import { useRef, useCallback, useState } from 'react';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import * as tf from '@tensorflow/tfjs';
import * as faceapi from 'face-api.js';

export type AIStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useAIModels() {
  const cocoModelRef = useRef<cocoSsd.ObjectDetection | null>(null);
  const [status, setStatus] = useState<AIStatus>('idle');
  const [loadingMessage, setLoadingMessage] = useState('');

  const loadModels = useCallback(async () => {
    try {
      setStatus('loading');
      
      setLoadingMessage('Inicializando TensorFlow.js...');
      await tf.ready();

      setLoadingMessage('Carregando modelo de detecção de objetos...');
      cocoModelRef.current = await cocoSsd.load({ base: 'lite_mobilenet_v2' });

      setLoadingMessage('Carregando modelo de detecção facial...');
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model/';
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL);

      setLoadingMessage('Sistema de segurança pronto!');
      setStatus('ready');
    } catch (err) {
      console.error('Error loading AI models:', err);
      setStatus('error');
      setLoadingMessage('Erro ao carregar modelos de IA.');
    }
  }, []);

  const detectFaces = useCallback(async (video: HTMLVideoElement) => {
    try {
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.4 }))
        .withFaceLandmarks(true);
      return detections;
    } catch {
      return [];
    }
  }, []);

  const detectObjects = useCallback(async (video: HTMLVideoElement) => {
    if (!cocoModelRef.current) return [];
    try {
      return await cocoModelRef.current.detect(video);
    } catch {
      return [];
    }
  }, []);

  // Check if head is turned based on face landmarks
  const isHeadTurned = useCallback((landmarks: faceapi.FaceLandmarks68) => {
    const nose = landmarks.getNose();
    const jaw = landmarks.getJawOutline();
    
    if (nose.length === 0 || jaw.length < 17) return false;

    const noseTip = nose[3]; // tip of nose
    const leftJaw = jaw[0];
    const rightJaw = jaw[16];
    
    const faceWidth = rightJaw.x - leftJaw.x;
    const noseCenterOffset = noseTip.x - (leftJaw.x + faceWidth / 2);
    const ratio = Math.abs(noseCenterOffset) / faceWidth;
    
    // If nose is more than 20% off center, head is turned
    return ratio > 0.2;
  }, []);

  return { status, loadingMessage, loadModels, detectFaces, detectObjects, isHeadTurned };
}
