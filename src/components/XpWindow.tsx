'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface XpWindowProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  onClose?: () => void;
  onMinimize?: () => void;
  className?: string;
  showMinMax?: boolean;
}

export default function XpWindow({
  title,
  icon,
  children,
  onClose,
  onMinimize,
  className = '',
  showMinMax = true,
}: XpWindowProps) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 8 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className={`xpwin ${className}`}
      role="region"
      aria-label={title}
    >
      <div className="xp-titlebar">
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
                aria-label={`Maximize ${title}`}
                disabled
                className="xp-cap max opacity-75"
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
