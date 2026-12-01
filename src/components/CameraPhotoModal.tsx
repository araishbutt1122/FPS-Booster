import React, { useEffect, useRef, useState } from 'react';
import { Camera, Image as ImageIcon, X, RefreshCw, Check } from 'lucide-react';
import { sound } from '../utils/audio.ts';
import { haptics } from '../utils/haptics.ts';

interface CameraPhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPhotoSelected: (file: File) => Promise<void> | void;
}

export const CameraPhotoModal: React.FC<CameraPhotoModalProps> = ({
  isOpen,
  onClose,
  onPhotoSelected,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCameraStream();
      setCameraError(null);
      setIsSaving(false);
    }
    return () => {
      stopCameraStream();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const startLiveCamera = async () => {
    haptics.selection();
    sound.playClick();
    setCameraError(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraError('Live camera unavailable — opening device camera / file picker.');
      cameraInputRef.current?.click();
    }
  };

  const handleCaptureFrame = async () => {
    const video = videoRef.current;
    if (!video) return;
    haptics.impactMedium();
    sound.playSuccess();
    setIsSaving(true);
    try {
      const canvas = document.createElement('canvas');
      const w = video.videoWidth || 480;
      const h = video.videoHeight || 480;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, w, h);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9)
        );
        if (blob) {
          const file = new File([blob], `booster_avatar_${Date.now()}.jpg`, {
            type: 'image/jpeg',
          });
          stopCameraStream();
          await onPhotoSelected(file);
          onClose();
        }
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    haptics.success();
    sound.playSuccess();
    setIsSaving(true);
    try {
      await onPhotoSelected(file);
      onClose();
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-[#071333] border border-cyan-400/70 rounded-3xl p-4 shadow-2xl space-y-3.5">
        <div className="flex items-center justify-between pb-2 border-b border-cyan-950">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center text-cyan-300">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-orbitron font-bold text-xs text-white">
                Profile Photo
              </h3>
              <p className="text-[10px] font-mono text-cyan-300">
                Take Photo or Choose from Device
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              onClose();
            }}
            aria-label="Close photo modal"
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {cameraActive ? (
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden bg-black border border-cyan-500/50 aspect-square max-h-64 mx-auto">
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={stopCameraStream}
                className="min-h-[42px] py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-orbitron font-bold flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleCaptureFrame}
                className="min-h-[42px] py-2 rounded-xl bg-emerald-400 text-black text-xs font-orbitron font-bold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Capture'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {cameraError && (
              <p className="text-[10px] font-mono text-amber-300 bg-amber-950/50 border border-amber-500/40 rounded-xl px-2.5 py-2">
                {cameraError}
              </p>
            )}

            <button
              type="button"
              disabled={isSaving}
              onClick={startLiveCamera}
              className="w-full min-h-[46px] py-2.5 px-3 rounded-2xl bg-cyan-500/20 border border-cyan-400/70 hover:bg-cyan-500/30 text-cyan-200 text-xs font-orbitron font-bold flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-cyan-300" />
              <span>Take Photo with Camera</span>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                haptics.selection();
                sound.playClick();
                galleryInputRef.current?.click();
              }}
              className="w-full min-h-[46px] py-2.5 px-3 rounded-2xl bg-[#040c1f] border border-cyan-800/70 hover:border-cyan-400 text-slate-200 text-xs font-orbitron font-bold flex items-center justify-center space-x-2 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-emerald-400" />
              <span>{isSaving ? 'Uploading...' : 'Upload from Gallery'}</span>
            </button>
          </div>
        )}

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
};
