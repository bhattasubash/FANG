'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface XpWindowProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  onClose?: () => void;
  onMinimize?: () => void;
  onMaximize?: () => void;
  isMaximized?: boolean;
  className?: string;
  showMinMax?: boolean;
}

export default function XpWindow({
  title,
  icon,
  children,
  onClose,
  onMinimize,
  onMaximize,
  isMaximized = false,
  className = '',
  showMinMax = true,
}: XpWindowProps) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 8 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className={`xpwin ${
        isMaximized
          ? '!fixed !inset-0 !z-[60] !h-dvh !w-screen !max-w-none !rounded-none !border-0'
          : className
      }`}
      role="region"
      aria-label={title}
    >
      <div className="xp-titlebar" onDoubleClick={onMaximize}>
        <span className="flex h-4 w-4 shrink-0 items-center justify-center">
          {icon}
        </span>
        <span className="xp-titlebar-text">{title}</span>
        <div className="xp-caps">
          {showMinMax && (
            <>
              <button
                type="button"
                aria-label={`Minimize ${title}`}
                onClick={onMinimize}
                className="xp-cap min"
              />
              <button
                type="button"
                aria-label={isMaximized ? `Restore ${title}` : `Maximize ${title}`}
                title={isMaximized ? 'Exit Focus mode' : 'Focus Canvas (Maximize)'}
                onClick={onMaximize}
                disabled={!onMaximize}
                className={`xp-cap max ${onMaximize ? '' : 'opacity-75'}`}
              />
            </>
          )}
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={onClose}
            className="xp-cap close"
          />
        </div>
      </div>
      <div className="xp-win-body">{children}</div>
    </motion.section>
  );
}
