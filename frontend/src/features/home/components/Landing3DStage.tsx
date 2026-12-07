import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '@/shared/types';

const LazyCelestialCanvas = lazy(() => import('./LandingCelestialCanvas'));

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export interface LandingScrollState {
  progress: number;
  velocity: number;
}

interface Landing3DStageProps {
  theme: ThemeMode;
  activeChapter?: number;
}

export const Landing3DStage: React.FC<Landing3DStageProps> = ({
  theme,
  activeChapter = 0,
}) => {
  const [webglSupported] = useState<boolean>(() => detectWebGL());
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [isVisible, setIsVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [lowPower, setLowPower] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const narrow = window.innerWidth < 768;
    const lowCores =
      typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
    return narrow || lowCores;
  });

  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const scrollRef = useRef<LandingScrollState>({ progress: 0, velocity: 0 });
  const chapterRef = useRef<number>(activeChapter);

  useEffect(() => {
    chapterRef.current = activeChapter;
  }, [activeChapter]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMediaChange = () => setReducedMotion(media.matches);
    media.addEventListener('change', onMediaChange);

    const onVisibility = () => setIsVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);

    const onResize = () => {
      const narrow = window.innerWidth < 768;
      const lowCores =
        typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
      setLowPower(narrow || lowCores);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      media.removeEventListener('change', onMediaChange);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      pointerRef.current = { x: 0, y: 0 };
      scrollRef.current = { progress: 0, velocity: 0 };
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      pointerRef.current = {
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      };
    };

    let lastY = window.scrollY;
    const onScroll = () => {
      const curY = window.scrollY;
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(curY / maxScroll, 0), 1);
      const delta = Math.max(-120, Math.min(120, curY - lastY));
      lastY = curY;
      scrollRef.current = {
        progress,
        velocity: Math.max(-1, Math.min(1, delta / 55)),
      };
    };

    onScroll();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion]);

  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      data-landing-3d-stage="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {/* Dreamy Pastel Starlight / Deep Nebula Atmospheric Backdrop Wash */}
      {isLight ? (
        <div
          className="anime-halftone absolute inset-0"
          style={{
            backgroundImage: [
              'radial-gradient(ellipse 68% 58% at 22% 24%, rgba(190, 214, 255, 0.52) 0%, transparent 72%)',
              'radial-gradient(ellipse 56% 52% at 74% 48%, rgba(247, 228, 164, 0.42) 0%, transparent 70%)',
              'radial-gradient(ellipse 75% 50% at 50% 92%, rgba(212, 206, 255, 0.48) 0%, transparent 72%)',
              'linear-gradient(165deg, #E8F0FF 0%, #F4F7FF 48%, #ECE8FF 100%)',
            ].join(', '),
          }}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: [
              'radial-gradient(ellipse 64% 54% at 72% 48%, rgba(128, 90, 206, 0.28) 0%, transparent 70%)',
              'radial-gradient(ellipse 52% 46% at 18% 80%, rgba(247, 228, 164, 0.08) 0%, transparent 66%)',
              'linear-gradient(165deg, #2A1A42 0%, #35234F 52%, #241639 100%)',
            ].join(', '),
          }}
        />
      )}

      {webglSupported && (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <LazyCelestialCanvas
              theme={theme}
              lowPower={lowPower}
              reducedMotion={reducedMotion}
              paused={!isVisible}
              pointerRef={pointerRef}
              scrollRef={scrollRef}
              chapterRef={chapterRef}
            />
          </Suspense>
        </SceneErrorBoundary>
      )}
    </div>
  );
};
