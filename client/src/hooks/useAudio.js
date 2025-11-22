import { useRef, useState, useEffect, useCallback } from "react";

export default function useAudio(srcList = []) {
  const audioRef = useRef(new Audio());
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  // Load selected track
  const load = useCallback((i) => {
    const src = srcList[i];
    if (!src) return;
    audioRef.current.src = src;
    audioRef.current.load();
    setProgress(0);
  }, [srcList]);

  // Control handlers
  const play = useCallback(async () => {
    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch (err) {
      console.warn("Playback blocked by browser, user interaction needed.", err);
    }
  }, []);

  const pause = useCallback(() => {
    audioRef.current.pause();
    setIsPlaying(false);
  }, []);

  const next = useCallback(() => {
    if (!srcList.length) return;
    const nextIndex = (index + 1) % srcList.length;
    setIndex(nextIndex);
  }, [index, srcList.length]);

  const prev = useCallback(() => {
    if (!srcList.length) return;
    const prevIndex = (index - 1 + srcList.length) % srcList.length;
    setIndex(prevIndex);
  }, [index, srcList.length]);

  // Load new track when index changes
  useEffect(() => {
    load(index);
    if (isPlaying) play();
  }, [index, srcList, isPlaying, load, play]);

  // Track progress
  useEffect(() => {
    const audio = audioRef.current;
    const update = () => setProgress((audio.currentTime / audio.duration) * 100 || 0);
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("ended", next);
    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("ended", next);
    };
  }, [index, srcList, next]);

  return { isPlaying, progress, play, pause, next, prev, index, setIndex };
}
