import { useCallback, useState } from 'react';

/** Rendering profile of the 3D experience, from the richest to the lightest. */
export type GraphicsQuality = 'high' | 'medium' | 'low';

/** Profiles in the order they are offered to the visitor. */
export const GRAPHICS_QUALITIES: readonly GraphicsQuality[] = ['high', 'medium', 'low'];

/**
 * Storage key shared with the game, which is served from the same origin.
 * The game reads it when the world starts, and the page of the game sets it to `low` after a WebGL context loss.
 */
const STORAGE_KEY = 'riwi_graphics_quality';

function isGraphicsQuality(value: string | null): value is GraphicsQuality {
  return value !== null && (GRAPHICS_QUALITIES as readonly string[]).includes(value);
}

function storedQuality(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Stores the profile for the game. Where the browser blocks storage the choice only lasts for this page. */
function storeQuality(quality: GraphicsQuality): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, quality);
  } catch {
    return;
  }
}

/** Returns the stored profile, or the one the game picks by itself: medium on touch devices, high elsewhere. */
export function readGraphicsQuality(): GraphicsQuality {
  const stored = storedQuality();
  if (isGraphicsQuality(stored)) return stored;
  return window.matchMedia('(pointer: coarse)').matches ? 'medium' : 'high';
}

/**
 * Graphics profile of the 3D experience, persisted in `localStorage` for the game.
 *
 * @returns The current profile, a setter that stores it, and `reload` to read it again from storage, for example
 * after the game lowered it by itself.
 */
export function useGraphicsQuality(): {
  quality: GraphicsQuality;
  setQuality: (quality: GraphicsQuality) => void;
  reload: () => void;
} {
  const [quality, setState] = useState<GraphicsQuality>(readGraphicsQuality);

  const setQuality = useCallback((next: GraphicsQuality) => {
    storeQuality(next);
    setState(next);
  }, []);

  const reload = useCallback(() => setState(readGraphicsQuality()), []);

  return { quality, setQuality, reload };
}
