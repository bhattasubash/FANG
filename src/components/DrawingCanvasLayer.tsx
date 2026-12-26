'use client';

import { useEffect, useRef } from 'react';

export type DrawToolMode = 'marker' | 'pen' | 'eraser';

interface DrawingCanvasLayerProps {
  active: boolean;
  tool: DrawToolMode;
  color: string;
  size: number;
  existingDataUrl?: string;
  onCommit: (dataUrl: string | undefined) => void;
}

const BASE_W = 1000;

export default function DrawingCanvasLayer({
  active,
  tool,
  color,
  size,
  existingDataUrl,
  onCommit,
}: DrawingCanvasLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  // Sync existing drawing PNG into the interactive canvas whenever tool activates or section switches
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const aspect = rect.width > 0 && rect.height > 0 ? rect.height / rect.width : 1.25;
    const targetW = BASE_W;
    const targetH = Math.round(BASE_W * aspect);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (existingDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = existingDataUrl;
    }
  }, [active, existingDataUrl]);

  if (!active) return null;

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const applyStrokeStyle = (ctx: CanvasRenderingContext2D) => {
    ctx.lineCap = tool === 'marker' ? 'square' : 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = size * 2.2;
    } else if (tool === 'marker') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.62;
      ctx.strokeStyle = color;
      ctx.lineWidth = size * 2.1;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, size * 0.65);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      aria-label={`Drawing canvas (${tool})`}
      className="pointer-events-auto absolute inset-0 z-[45] h-full w-full touch-none"
      style={{
        cursor: tool === 'eraser' ? 'cell' : 'crosshair',
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const pt = getPoint(e);
        drawingRef.current = true;
        lastPtRef.current = pt;
        ctx.save();
        applyStrokeStyle(ctx);
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
        ctx.stroke();
        ctx.restore();
      }}
      onPointerMove={(e) => {
        if (!drawingRef.current || !lastPtRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        const pt = getPoint(e);
        const midX = (lastPtRef.current.x + pt.x) / 2;
        const midY = (lastPtRef.current.y + pt.y) / 2;
        ctx.save();
        applyStrokeStyle(ctx);
        ctx.beginPath();
        ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
        ctx.quadraticCurveTo(lastPtRef.current.x, lastPtRef.current.y, midX, midY);
        ctx.stroke();
        ctx.restore();
        lastPtRef.current = pt;
      }}
      onPointerUp={(e) => {
        if (!drawingRef.current) return;
        drawingRef.current = false;
        lastPtRef.current = null;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        const canvas = canvasRef.current;
        if (!canvas) return;
        const url = canvas.toDataURL('image/png');
        onCommit(url);
      }}
      onLostPointerCapture={() => {
        drawingRef.current = false;
        lastPtRef.current = null;
      }}
    />
  );
}
