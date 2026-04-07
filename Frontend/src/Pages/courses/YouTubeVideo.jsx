import { useState } from "react";
import { Play, Maximize2, Minimize2, AlertCircle } from "lucide-react";

export default function YouTubeVideo({
  videoId,
  title,
  autoplay = false,
  onPlay,
}) {
  const [isPlaying, setIsPlaying] = useState(autoplay);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState(false);

  const embedUrl = `https://www.youtube.com/embed/${videoId}${
    autoplay ? "?autoplay=1" : ""
  }`;

  const handlePlay = () => {
    setIsPlaying(true);
    if (onPlay) {
      onPlay(); // Call the onPlay callback when video starts
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleError = () => {
    setError(true);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center w-full p-8 bg-gray-100 rounded-xl aspect-video dark:bg-gray-800">
        <AlertCircle className="w-12 h-12 mb-3 text-red-500" />
        <p className="text-gray-600 dark:text-gray-400">Failed to load video</p>
      </div>
    );
  }

  if (!videoId) {
    return (
      <div className="flex flex-col items-center justify-center w-full p-8 bg-gray-100 rounded-xl aspect-video dark:bg-gray-800">
        <AlertCircle className="w-12 h-12 mb-3 text-yellow-500" />
        <p className="text-gray-600 dark:text-gray-400">Invalid video ID</p>
      </div>
    );
  }

  return (
    <div
      className={`relative bg-black rounded-xl overflow-hidden transition-all ${
        isFullscreen ? "fixed inset-0 z-50 rounded-none" : "w-full aspect-video"
      }`}
    >
      {!isPlaying ? (
        <div
          className="relative w-full h-full cursor-pointer group"
          onClick={handlePlay}
        >
          <img
            src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
            alt={title}
            className="object-cover w-full h-full"
            onError={(e) => {
              e.target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center transition-colors bg-black/30 group-hover:bg-black/40">
            <div className="flex items-center justify-center w-20 h-20 transition-transform transform bg-red-600 rounded-full shadow-xl group-hover:scale-110">
              <Play className="w-10 h-10 ml-1 text-white" />
            </div>
          </div>
          <div className="absolute text-lg font-medium text-white bottom-4 left-4 drop-shadow-lg">
            {title}
          </div>
        </div>
      ) : (
        <div className="relative w-full h-full">
          <iframe
            src={embedUrl}
            title={title || "YouTube Video"}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            onError={handleError}
          />
          <button
            onClick={toggleFullscreen}
            className="absolute p-2 text-white transition-colors rounded-lg bg-black/50 bottom-4 right-4 hover:bg-black/70"
          >
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5" />
            ) : (
              <Maximize2 className="w-5 h-5" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
