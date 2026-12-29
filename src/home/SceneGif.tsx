import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  /** scene id whose entrance gates playback (matches useSceneIntro's id) */
  scene: string;
  src: string;
  /** the GIF's first frame as a still */
  poster: string;
};

/**
 * A GIF can't be paused, so it holds its first frame (the poster) until the
 * scene's entrance has finished (`mappy:scene-settled` from useSceneIntro),
 * then swaps in the GIF from frame 0. Leaving the scene puts the poster back,
 * so every visit starts at the beginning. A fresh <img> (new key) per visit is
 * what restarts the animation; the GIF is preloaded on arrival so the swap
 * doesn't flash empty. In the native-flow layout (reduced motion) it starts
 * when it scrolls into view.
 */
export default function SceneGif({ scene, src, poster, alt = "", ...img }: Props) {
  const [run, setRun] = useState(0); // 0 = poster; n = nth playback
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let visit = 0;
    let loaded: Promise<void> | null = null;
    const preload = () =>
      (loaded ??= new Promise<void>((resolve) => {
        const im = new Image();
        im.onload = im.onerror = () => resolve();
        im.src = src;
      }));
    const mine = (e: Event) => (e as CustomEvent<{ id?: string }>).detail?.id === scene;

    let playing = false;
    const onArrive = (e: Event) => {
      if (!mine(e)) return;
      void preload();
    };
    const onSettled = (e: Event) => {
      if (mine(e)) start();
    };
    const start = () => {
      if (playing) return;
      playing = true;
      const v = ++visit;
      void preload().then(() => {
        if (v === visit) setRun((r) => r + 1);
      });
    };
    const onLeave = (e: Event) => {
      if (!mine(e)) return;
      visit++;
      playing = false;
      setRun(0);
    };
    document.addEventListener("mappy:scene-arrive", onArrive);
    document.addEventListener("mappy:scene-settled", onSettled);
    document.addEventListener("mappy:scene-leave", onLeave);

    const el = ref.current;
    // opened by a direct link: the scene was already up before we could listen
    const stage = el?.closest<HTMLElement>("[data-story-overlay]");
    const flowing = document.documentElement.classList.contains("mobile-cinematic-mode");
    if (stage && !stage.hidden && !stage.inert && !flowing) start();
    const io = el
      ? new IntersectionObserver(
          (entries, observer) => {
            if (!document.documentElement.classList.contains("mobile-cinematic-mode")) return;
            if (entries.some((entry) => entry.isIntersecting)) {
              observer.disconnect();
              void preload().then(() => setRun((r) => r || 1));
            }
          },
          { threshold: 0.25 },
        )
      : null;
    if (el && io) io.observe(el);

    return () => {
      visit++;
      document.removeEventListener("mappy:scene-arrive", onArrive);
      document.removeEventListener("mappy:scene-settled", onSettled);
      document.removeEventListener("mappy:scene-leave", onLeave);
      io?.disconnect();
    };
  }, [scene, src]);

  return (
    <img key={run} ref={ref} src={run ? src : poster} alt={alt} decoding="async" draggable={false} {...img} />
  );
}
