'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type PanInfo,
} from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight02Icon, Tick02Icon } from '@hugeicons/core-free-icons';

import './SlideCommit.css';

const PAD = 4;

export interface SlideCommitProps {
  label?: React.ReactNode;
  doneLabel?: React.ReactNode;
  errorLabel?: React.ReactNode;
  onConfirm?: () => Promise<unknown> | void;
  onDone?: () => void;
  onError?: (reason: unknown) => void;
  trackColor?: string;
  handleColor?: string;
  successColor?: string;
  dangerColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  speed?: number;
  returnBounce?: number;
  landingDip?: number;
  holdMs?: number;
  disabled?: boolean;
  active?: boolean;
  onClickActive?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export default function SlideCommit({
  label = 'Slide to other side',
  doneLabel = '',
  errorLabel = 'failed',
  onConfirm,
  onDone,
  onError,
  trackColor = '#000000',
  handleColor = '#ffd51c',
  successColor = '#ffd51c',
  dangerColor = '#e5484d',
  width = 196,
  height = 46,
  radius = 100,
  disabled = false,
  active,
  onClickActive,
  icon,
  className = '',
}: SlideCommitProps) {
  const [phase, setPhase] = useState<'idle' | 'pending' | 'done' | 'error'>(
    active ? 'done' : 'idle'
  );
  const [held, setHeld] = useState(false);
  const [hot, setHot] = useState(false);

  const GRIP = height - PAD * 2;
  const INNER = width - PAD * 2;
  const TRAVEL = Math.max(1, INNER - GRIP);

  const x = useMotionValue(active ? TRAVEL : 0);
  const isDragging = useRef(false);

  // Smooth transforms based on knob position x
  const fillWidth = useTransform(x, (v) => `${Math.max(GRIP, v + GRIP)}px`);
  const labelOpacity = useTransform(x, [0, TRAVEL * 0.6], [0.95, 0]);
  const labelTranslateX = useTransform(x, [0, TRAVEL * 0.6], [0, 14]);

  // Sync with external active prop smoothly
  useEffect(() => {
    if (active && phase !== 'done') {
      setPhase('done');
      animate(x, TRAVEL, {
        type: 'spring',
        stiffness: 300,
        damping: 26,
        mass: 0.6,
      });
    } else if (!active && phase === 'done') {
      setPhase('idle');
      animate(x, 0, {
        type: 'spring',
        stiffness: 280,
        damping: 24,
        mass: 0.7,
      });
    }
  }, [active]);

  const commit = useCallback(() => {
    setPhase('done');
    let out: unknown;
    try {
      out = onConfirm?.();
    } catch (err) {
      setPhase('error');
      onError?.(err);
      animate(x, 0, { type: 'spring', stiffness: 280, damping: 24 });
      return;
    }

    if (out && typeof (out as Promise<unknown>).then === 'function') {
      setPhase('pending');
      (out as Promise<unknown>)
        .then(() => {
          setPhase('done');
          onDone?.();
        })
        .catch((err) => {
          setPhase('error');
          onError?.(err);
          animate(x, 0, { type: 'spring', stiffness: 280, damping: 24 });
        });
    } else {
      onDone?.();
    }
  }, [onConfirm, onDone, onError, x]);

  const handleDragStart = () => {
    isDragging.current = true;
    setHeld(true);
  };

  const handleDrag = () => {
    isDragging.current = true;
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setHeld(false);
    setTimeout(() => {
      isDragging.current = false;
    }, 50);

    const currentX = x.get();

    if (phase === 'done') {
      // Returning from right to left
      if (currentX <= TRAVEL * 0.5 || info.velocity.x < -140) {
        animate(x, 0, {
          type: 'spring',
          stiffness: 300,
          damping: 24,
          mass: 0.6,
        }).then(() => {
          setPhase('idle');
          onClickActive?.();
        });
      } else {
        animate(x, TRAVEL, {
          type: 'spring',
          stiffness: 300,
          damping: 24,
          mass: 0.6,
        });
      }
      return;
    }

    // Forward sliding from left to right: generous 50% travel OR forward velocity flick > 140
    if (currentX >= TRAVEL * 0.5 || info.velocity.x > 140) {
      animate(x, TRAVEL, {
        type: 'spring',
        stiffness: 340,
        damping: 26,
        mass: 0.55,
      }).then(() => {
        commit();
      });
    } else {
      animate(x, 0, {
        type: 'spring',
        stiffness: 280,
        damping: 24,
        mass: 0.7,
      });
    }
  };

  // Click on track or knob to toggle seamlessly
  const handleTrackClick = (e: React.MouseEvent) => {
    if (disabled || isDragging.current) return;

    if (phase === 'done') {
      animate(x, 0, {
        type: 'spring',
        stiffness: 280,
        damping: 24,
        mass: 0.7,
      }).then(() => {
        setPhase('idle');
        onClickActive?.();
      });
      return;
    }

    if (phase === 'idle') {
      animate(x, TRAVEL, {
        type: 'spring',
        stiffness: 320,
        damping: 26,
        mass: 0.55,
      }).then(() => {
        commit();
      });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || phase === 'pending') return;

    if (phase === 'done') {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'Home') {
        e.preventDefault();
        animate(x, 0, { type: 'spring', stiffness: 280, damping: 24 }).then(() => {
          setPhase('idle');
          onClickActive?.();
        });
      }
      return;
    }

    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight' || e.key === 'End') {
      e.preventDefault();
      animate(x, TRAVEL, {
        type: 'spring',
        stiffness: 320,
        damping: 26,
        mass: 0.55,
      }).then(() => {
        commit();
      });
    }
  };

  const iconSize = Math.round(GRIP * 0.44);
  const isDone = phase === 'done';

  return (
    <div
      className={`slide-commit ${className}`}
      data-phase={phase}
      data-held={held ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      style={{
        width,
        height,
        borderRadius: radius,
      }}
      onClick={handleTrackClick}
      onMouseEnter={() => setHot(true)}
      onMouseLeave={() => {
        setHot(false);
        setHeld(false);
      }}
    >
      <div
        className="slide-commit__track"
        style={{
          backgroundColor: trackColor,
          borderColor: handleColor,
          borderRadius: radius,
        }}
      >
        {/* Soft Golden Fill Trail Behind Knob */}
        <motion.div
          className="slide-commit__fill-trail"
          style={{
            width: fillWidth,
            borderRadius: radius,
          }}
        />

        {/* Shimmering Editorial Label */}
        <motion.div
          className="slide-commit__label"
          style={{
            opacity: labelOpacity,
            x: labelTranslateX,
          }}
          aria-hidden="true"
        >
          <span className="slide-commit__text-shimmer">{label}</span>
        </motion.div>

        {/* Done State Label (when on other side) */}
        {isDone && (
          <motion.div
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 0.9, x: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="slide-commit__done-label"
          >
            {doneLabel || (
              <span className="slide-commit__done-text font-editorial italic text-xs tracking-wide">
                The Other Side
              </span>
            )}
          </motion.div>
        )}

        {/* The Sliding Knob (Circular Gold Pill) */}
        <motion.div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={typeof label === 'string' ? label : 'Slide to other side'}
          aria-valuenow={Math.round((x.get() / TRAVEL) * 100)}
          className="slide-commit__knob"
          style={{
            x,
            width: GRIP,
            height: GRIP,
            borderRadius: '50%',
            backgroundColor: isDone ? successColor : handleColor,
          }}
          drag="x"
          dragConstraints={{ left: 0, right: TRAVEL }}
          dragElastic={0.06}
          dragMomentum={false}
          onDragStart={handleDragStart}
          onDrag={handleDrag}
          onDragEnd={handleDragEnd}
          onKeyDown={onKeyDown}
          whileHover={{
            scale: 1.05,
            boxShadow: '0 0 18px rgba(255, 213, 28, 0.7), 0 2px 8px rgba(0,0,0,0.5)',
          }}
          whileTap={{
            scale: 1.02,
            boxShadow: '0 0 22px rgba(255, 213, 28, 0.85), 0 2px 6px rgba(0,0,0,0.6)',
          }}
        >
          {isDone ? (
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center text-[#111111]"
            >
              {hot ? (
                <HugeiconsIcon icon={ArrowRight02Icon} className="rotate-180" size={iconSize} strokeWidth={2.8} />
              ) : (
                <HugeiconsIcon icon={Tick02Icon} size={iconSize} strokeWidth={2.8} />
              )}
            </motion.div>
          ) : (
            <motion.div
              animate={{
                x: hot && !held ? [0, 2.5, 0] : 0,
              }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="flex items-center justify-center text-[#111111]"
            >
              {icon ?? <HugeiconsIcon icon={ArrowRight02Icon} size={iconSize} strokeWidth={2.6} />}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
