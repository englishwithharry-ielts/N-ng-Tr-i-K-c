import { useEffect, useState } from 'react';

type ClockListener = (nowMs: number) => void;

/**
 * Single shared 1-second UI countdown clock.
 * - Starts automatically when the first subscriber mounts.
 * - Stops completely when zero subscribers are active.
 * - Pauses automatically while the browser tab is hidden to save mobile CPU/battery.
 */
class SharedUiClock {
  private listeners = new Set<ClockListener>();
  private intervalId: number | null = null;
  private visibilityBound = false;

  private handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
      this.stopInterval();
    } else if (this.listeners.size > 0) {
      this.startInterval();
      this.emit(Date.now());
    }
  };

  private emit(now: number) {
    this.listeners.forEach(listener => listener(now));
  }

  private startInterval() {
    if (this.intervalId !== null || typeof window === 'undefined') return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    this.intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      this.emit(Date.now());
    }, 1000);
  }

  private stopInterval() {
    if (this.intervalId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  public subscribe(listener: ClockListener): () => void {
    if (typeof document !== 'undefined' && !this.visibilityBound) {
      this.visibilityBound = true;
      document.addEventListener('visibilitychange', this.handleVisibility);
    }
    this.listeners.add(listener);
    this.startInterval();
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.stopInterval();
      }
    };
  }
}

export const sharedUiClock = new SharedUiClock();

/**
 * React hook subscribed to the single shared 1-second clock.
 * Pass `enabled = false` when the component is hidden or has no active countdowns.
 */
export function useSharedClock(enabled = true): number {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    setNowMs(Date.now());
    return sharedUiClock.subscribe(setNowMs);
  }, [enabled]);

  return nowMs;
}
