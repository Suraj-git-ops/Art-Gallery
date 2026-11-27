import { useEffect, useRef } from 'react';

interface ParticleGulpVortexProps {
  active: boolean;
  onComplete?: () => void;
  duration?: number;
}

/**
 * Timer controller for the particle gulp transition into the music button.
 * No canvas circles, no borders, and no extra overlay effects:
 * all particles on screen are directly rendered and gulped by the 3D WebGL engine
 * inside BotanicalTunnelCanvas directly into the music button.
 */
export function ParticleGulpVortex({
  active,
  onComplete,
  duration = 950,
}: ParticleGulpVortexProps) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!active) return;

    const timer = window.setTimeout(() => {
      onCompleteRef.current?.();
    }, duration);

    return () => {
      window.clearTimeout(timer);
    };
  }, [active, duration]);

  return null;
}

export default ParticleGulpVortex;
