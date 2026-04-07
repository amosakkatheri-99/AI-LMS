import { useState, useEffect } from "react";
import { Play, CheckCircle, Clock, Menu, X, List } from "lucide-react";
import YouTubeVideo from "./YouTubeVideo"; // Ensure this is the correct relative path

export default function YouTubePlaylist({ videos, courseId, courseTitle }) {
  const [currentVideo, setCurrentVideo] = useState(0);
  const [watchedVideos, setWatchedVideos] = useState([]);
  const [showPlaylist, setShowPlaylist] = useState(true);
  const [playlistData, setPlaylistData] = useState([]);

  // Process videos data - handle different possible structures
  useEffect(() => {
    if (videos) {
      // If videos is an array
      if (Array.isArray(videos)) {
        setPlaylistData(videos);
      }
      // If videos has a videos property (like { type: "individual", videos: [...] })
      else if (videos.videos && Array.isArray(videos.videos)) {
        setPlaylistData(videos.videos);
      }
      // If videos has a items property
      else if (videos.items && Array.isArray(videos.items)) {
        setPlaylistData(videos.items);
      }
      // If videos is an object with other structure
      else if (typeof videos === "object") {
        // Try to extract any array property
        const arrayProp = Object.values(videos).find((val) =>
          Array.isArray(val)
        );
        if (arrayProp) {
          setPlaylistData(arrayProp);
        }
      }
    }
  }, [videos]);

  const markAsWatched = (index) => {
    if (!watchedVideos.includes(index)) {
      setWatchedVideos([...watchedVideos, index]);
    }
  };

  if (!playlistData || playlistData.length === 0) {
    return (
      <div className="p-8 text-center bg-gray-50 dark:bg-gray-800 rounded-xl">
        <List className="w-12 h-12 mx-auto mb-3 text-gray-400" />
        <p className="text-gray-500 dark:text-gray-400">
          No videos in this playlist
        </p>
      </div>
    );
  }

  const currentVideoData = playlistData[currentVideo] || { id: "", title: "" };

  // Get video ID (handle different property names)
  const getVideoId = (video) => {
    return (
      video.videoId ||
      video.id ||
      video.youtubeId ||
      video.url?.split("v=")[1]?.split("&")[0]
    );
  };

  // Get video title (handle different property names)
  const getVideoTitle = (video, index) => {
    return video.title || video.name || `Video ${index + 1}`;
  };

  // Get video duration (handle different property names)
  const getVideoDuration = (video) => {
    return video.duration || video.length || "10:00";
  };

  return (
    <div className="space-y-6">
      {/* Video Player Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700">
        <YouTubeVideo
          videoId={getVideoId(currentVideoData)}
          title={getVideoTitle(currentVideoData, currentVideo)}
          autoplay={true}
          onPlay={() => markAsWatched(currentVideo)}
        />

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white">
            {getVideoTitle(currentVideoData, currentVideo)}
          </h3>
          {currentVideoData.description && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {currentVideoData.description}
            </p>
          )}
        </div>
      </div>

      {/* Playlist Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
              <List className="w-5 h-5" />
              Playlist Content
            </h3>
            <p className="text-sm text-gray-500">
              {playlistData.length} videos • {watchedVideos.length} completed
            </p>
          </div>
          <button
            onClick={() => setShowPlaylist(!showPlaylist)}
            className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            {showPlaylist ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Playlist Items */}
        <div
          className={`${
            showPlaylist ? "block" : "hidden lg:block"
          } max-h-[400px] overflow-y-auto`}
        >
          {playlistData.map((video, index) => {
            const videoId = getVideoId(video);
            const isCurrent = currentVideo === index;
            const isWatched = watchedVideos.includes(index);

            return (
              <button
                key={index}
                onClick={() => {
                  setCurrentVideo(index);
                  if (window.innerWidth < 1024) {
                    setShowPlaylist(false);
                  }
                }}
                className={`w-full p-3 flex items-start space-x-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0 ${
                  isCurrent ? "bg-blue-50 dark:bg-blue-900/20" : ""
                }`}
              >
                {/* Thumbnail */}
                <div className="relative flex-shrink-0">
                  <img
                    src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                    alt=""
                    className="object-cover w-24 rounded-lg h-14"
                    onError={(e) => {
                      e.target.src = `https://img.youtube.com/vi/${videoId}/default.jpg`;
                    }}
                  />
                  {isWatched && (
                    <div className="absolute bottom-1 right-1">
                      <CheckCircle className="w-4 h-4 text-green-500 bg-white rounded-full" />
                    </div>
                  )}
                  {isCurrent && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/40">
                      <Play className="w-6 h-6 text-white" />
                    </div>
                  )}
                </div>

                {/* Video Info */}
                <div className="flex-1 text-left">
                  <h4 className="text-sm font-medium text-gray-800 dark:text-white line-clamp-2">
                    {getVideoTitle(video, index)}
                  </h4>
                  <div className="flex items-center mt-1 space-x-2 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{getVideoDuration(video)}</span>
                    {isWatched && (
                      <>
                        <span>•</span>
                        <span className="text-green-600">Completed</span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Progress Bar */}
        {watchedVideos.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2 text-sm">
              <span className="text-gray-600 dark:text-gray-400">Progress</span>
              <span className="font-medium text-blue-600">
                {Math.round((watchedVideos.length / playlistData.length) * 100)}
                %
              </span>
            </div>
            <div className="w-full h-2 overflow-hidden bg-gray-200 rounded-full dark:bg-gray-700">
              <div
                className="h-full transition-all duration-500 bg-gradient-to-r from-blue-600 to-indigo-600"
                style={{
                  width: `${
                    (watchedVideos.length / playlistData.length) * 100
                  }%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
