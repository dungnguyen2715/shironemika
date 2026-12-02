import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '@/types';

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

export interface MeteorBurstEvent {
  nx: number;
  ny: number;
  id: number;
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
    const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
    return narrow || lowCores;
  });

  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const scrollRef = useRef<LandingScrollState>({ progress: 0, velocity: 0 });
  const chapterRef = useRef<number>(activeChapter);
  const meteorQueueRef = useRef<MeteorBurstEvent[]>([]);
  const meteorIdRef = useRef<number>(1);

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
      meteorQueueRef.current = [];
      return;
    }

    let prevClientX = window.innerWidth * 0.5;
    let prevClientY = window.innerHeight * 0.5;
    let lastSwipeTrigger = 0;

    const pushMeteor = (clientX: number, clientY: number) => {
      const nx = Math.max(-1, Math.min(1, (clientX / window.innerWidth) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, -((clientY / window.innerHeight) * 2 - 1)));
      if (meteorQueueRef.current.length < 6) {
        meteorQueueRef.current.push({ nx, ny, id: meteorIdRef.current++ });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      pointerRef.current = {
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      };

      const dist = Math.hypot(e.clientX - prevClientX, e.clientY - prevClientY);
      prevClientX = e.clientX;
      prevClientY = e.clientY;
      const now = performance.now();
      if (dist > 52 && now - lastSwipeTrigger > 420) {
        lastSwipeTrigger = now;
        pushMeteor(e.clientX, e.clientY);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pushMeteor(e.clientX, e.clientY);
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
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion]);

  if (!webglSupported) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-landing-3d-stage="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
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
            meteorQueueRef={meteorQueueRef}
          />
        </Suspense>
      </SceneErrorBoundary>
    </div>
  );
};
