import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, Download } from 'lucide-react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';

export default function AudioPlayer({ audio }) {
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!audio || !audio.audio_base64) return;

    const audioElement = new Audio(`data:audio/mp3;base64,${audio.audio_base64}`);
    audioRef.current = audioElement;

    audioElement.addEventListener('loadedmetadata', () => {
      setDuration(audioElement.duration);
    });

    audioElement.addEventListener('timeupdate', () => {
      setCurrentTime(audioElement.currentTime);
    });

    audioElement.addEventListener('ended', () => {
      setPlaying(false);
      setCurrentTime(0);
    });

    return () => {
      audioElement.pause();
      audioElement.src = '';
    };
  }, [audio]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setPlaying(!playing);
  };

  const handleSeek = (value) => {
    if (!audioRef.current) return;
    const newTime = value[0];
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const downloadAudio = () => {
    const link = document.createElement('a');
    link.href = `data:audio/mp3;base64,${audio.audio_base64}`;
    link.download = 'audio-lesson.mp3';
    link.click();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!audio) {
    return <div>No audio available</div>;
  }

  return (
    <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8">
      <div className="flex items-center gap-4 mb-6">
        <Volume2 className="w-8 h-8 text-[#E65100]" />
        <h2 className="font-heading text-3xl font-bold">Audio Lesson</h2>
      </div>

      <div className="bg-[#F9F7F2] border-2 border-[#E6E4DC] rounded-lg p-6 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Button
            onClick={togglePlay}
            data-testid="audio-play-btn"
            className="bg-[#E65100] hover:bg-[#BF360C] text-white w-14 h-14 rounded-full p-0"
          >
            {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
          </Button>

          <div className="flex-1">
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={0.1}
              onValueChange={handleSeek}
              className="mb-2"
            />
            <div className="flex justify-between text-sm text-[#2D3133]">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <Button
            onClick={downloadAudio}
            data-testid="audio-download-btn"
            variant="outline"
            className="border-2 border-[#1A1D1E]"
          >
            <Download className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="bg-[#F9F7F2] border-2 border-[#E6E4DC] rounded-lg p-6">
        <h3 className="font-semibold text-lg mb-3">Transcript</h3>
        <p className="text-[#2D3133] leading-relaxed whitespace-pre-wrap">
          {audio.text}
        </p>
      </div>
    </div>
  );
}