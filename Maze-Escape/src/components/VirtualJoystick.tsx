import React, { useRef, useState, useEffect, useCallback } from 'react';

interface VirtualJoystickProps {
  onVectorChange: (vec: { x: number; z: number }) => void;
  disabled?: boolean;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  onVectorChange,
  disabled = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const touchIdRef = useRef<number | null>(null);

  const maxRadius = 45; // Max radius for knob displacement

  const handleStart = (clientX: number, clientY: number) => {
    if (disabled) return;
    setActive(true);
    updatePosition(clientX, clientY);
  };

  const updatePosition = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const distance = Math.hypot(dx, dy);

    if (distance === 0) {
      setKnobPos({ x: 0, y: 0 });
      onVectorChange({ x: 0, z: 0 });
      return;
    }

    const angle = Math.atan2(dy, dx);
    const clampedDistance = Math.min(distance, maxRadius);
    const knobX = Math.cos(angle) * clampedDistance;
    const knobY = Math.sin(angle) * clampedDistance;

    setKnobPos({ x: knobX, y: knobY });

    // Normalize -1 to 1 vector
    const normX = knobX / maxRadius;
    const normZ = knobY / maxRadius; // Screen Y corresponds to 3D Z
    onVectorChange({ x: normX, z: normZ });
  }, [onVectorChange, maxRadius]);

  const handleEnd = useCallback(() => {
    setActive(false);
    setKnobPos({ x: 0, y: 0 });
    touchIdRef.current = null;
    onVectorChange({ x: 0, z: 0 });
  }, [onVectorChange]);

  // Touch event handlers
  const onTouchStart = (e: React.TouchEvent) => {
    if (disabled || touchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    touchIdRef.current = touch.identifier;
    handleStart(touch.clientX, touch.clientY);
  };

  const onTouchMove = useCallback((e: TouchEvent) => {
    if (touchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        updatePosition(touch.clientX, touch.clientY);
        break;
      }
    }
  }, [updatePosition]);

  const onTouchEnd = useCallback((e: TouchEvent) => {
    if (touchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        handleEnd();
        break;
      }
    }
  }, [handleEnd]);

  // Mouse fallback for joystick testing
  const onMouseDown = (e: React.MouseEvent) => {
    handleStart(e.clientX, e.clientY);
  };

  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => {
      if (active && touchIdRef.current === null) {
        updatePosition(e.clientX, e.clientY);
      }
    };
    const handleWindowMouseUp = () => {
      if (active && touchIdRef.current === null) {
        handleEnd();
      }
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [active, handleEnd, onTouchEnd, onTouchMove, updatePosition]);

  return (
    <div
      id="virtual-joystick-wrapper"
      className="select-none pointer-events-auto touch-none"
    >
      <div
        ref={containerRef}
        id="virtual-joystick-base"
        onTouchStart={onTouchStart}
        onMouseDown={onMouseDown}
        className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center transition-colors border backdrop-blur-md shadow-2xl ${
          active
            ? 'bg-cyan-950/40 border-cyan-400/60 shadow-cyan-500/30 ring-2 ring-cyan-400/30'
            : 'bg-slate-900/40 border-slate-700/50 shadow-black/60'
        }`}
      >
        {/* Directional crosshair markings */}
        <div className="absolute top-2 w-1.5 h-1.5 rounded-full bg-cyan-500/40" />
        <div className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-cyan-500/40" />
        <div className="absolute left-2 w-1.5 h-1.5 rounded-full bg-cyan-500/40" />
        <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-cyan-500/40" />

        {/* Joystick Thumb Knob */}
        <div
          id="virtual-joystick-knob"
          style={{
            transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
            transition: active ? 'none' : 'transform 0.15s ease-out',
          }}
          className={`w-12 h-12 rounded-full border flex items-center justify-center shadow-lg pointer-events-none ${
            active
              ? 'bg-gradient-to-br from-cyan-400 to-sky-600 border-white text-white shadow-cyan-400/50'
              : 'bg-gradient-to-br from-slate-700 to-slate-800 border-slate-500/50 text-slate-300'
          }`}
        >
          <div className="w-4 h-4 rounded-full bg-white/40 shadow-inner" />
        </div>
      </div>
    </div>
  );
};
