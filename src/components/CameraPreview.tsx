interface CameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  isFloating?: boolean;
}

const CameraPreview = ({ videoRef, isFloating = true }: CameraPreviewProps) => {
  if (isFloating) {
    return (
      <div className="camera-preview-container">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover camera-preview"
        />
        <div className="absolute top-1 left-1 flex items-center gap-1 bg-destructive/90 text-destructive-foreground text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 bg-destructive-foreground rounded-full animate-pulse" />
          REC
        </div>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className="w-full h-full object-cover camera-preview"
    />
  );
};

export default CameraPreview;
