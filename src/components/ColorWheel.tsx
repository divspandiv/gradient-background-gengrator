'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { getColorFromPosition, getPositionFromColor, hexToHsl, hslToHex, HSLColor } from '@/lib/colorUtils';

interface ColorWheelProps {
  color1: string;
  color2: string;
  onColor1Change: (color: string) => void;
  onColor2Change: (color: string) => void;
  size?: number;
  showLightnessSlider?: boolean;
}

export function ColorWheel({
  color1,
  color2,
  onColor1Change,
  onColor2Change,
  size = 280,
  showLightnessSlider = true
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeControl, setActiveControl] = useState<1 | 2 | null>(null);
  const [lastUsedControl, setLastUsedControl] = useState<1 | 2>(1);
  const [lightness, setLightness] = useState(50);

  useEffect(() => {
    const hsl1 = hexToHsl(color1);
    const hsl2 = hexToHsl(color2);
    setLightness((hsl1.l + hsl2.l) / 2);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 10;

    ctx.clearRect(0, 0, size, size);

    for (let angle = 0; angle < 360; angle += 1) {
      const startAngle = (angle - 0.5) * (Math.PI / 180);
      const endAngle = (angle + 0.5) * (Math.PI / 180);

      for (let r = 0; r <= radius; r += 1) {
        const saturation = (r / radius) * 100;
        const color = hslToHex({ h: angle, s: saturation, l: lightness });

        ctx.beginPath();
        ctx.arc(centerX, centerY, r, startAngle, endAngle);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }, [size, lightness]);

  const getColorAtPosition = useCallback((x: number, y: number): { angle: number; saturation: number; color: string } => {
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 10;

    const dx = x - centerX;
    const dy = y - centerY;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    const distance = Math.min(Math.sqrt(dx * dx + dy * dy), radius);
    const saturation = (distance / radius) * 100;
    const color = hslToHex({ h: angle, s: saturation, l: lightness });

    return { angle, saturation, color };
  }, [size, lightness]);

  const getPositionFromColorAndLightness = (color: string) => {
    const hsl = hexToHsl(color);
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 10;

    const angle = hsl.h * (Math.PI / 180);
    const distance = (hsl.s / 100) * radius;

    return {
      x: centerX + Math.cos(angle) * distance,
      y: centerY + Math.sin(angle) * distance
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement | HTMLDivElement>, control?: 1 | 2) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || !canvasRef.current) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (control) {
      setActiveControl(control);
      setLastUsedControl(control);
    } else {
      const pos1 = getPositionFromColorAndLightness(color1);
      const pos2 = getPositionFromColorAndLightness(color2);

      const dist1 = Math.sqrt((x - pos1.x) ** 2 + (y - pos1.y) ** 2);
      const dist2 = Math.sqrt((x - pos2.x) ** 2 + (y - pos2.y) ** 2);

      if (dist1 < 20 || dist2 < 20) {
        const selectedControl = dist1 <= dist2 ? 1 : 2;
        setActiveControl(selectedControl);
        setLastUsedControl(selectedControl);
      } else {
        const result = getColorAtPosition(x, y);
        if (lastUsedControl === 1) {
          onColor1Change(result.color);
        } else {
          onColor2Change(result.color);
        }
        setActiveControl(lastUsedControl);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!activeControl) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const result = getColorAtPosition(x, y);
    if (activeControl === 1) {
      onColor1Change(result.color);
    } else {
      onColor2Change(result.color);
    }
    setLastUsedControl(activeControl);
  };

  const handleMouseUp = () => {
    setActiveControl(null);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    canvasRef.current?.dispatchEvent(mouseEvent);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    canvasRef.current?.dispatchEvent(mouseEvent);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const mouseEvent = new MouseEvent('mouseup', {});
    canvasRef.current?.dispatchEvent(mouseEvent);
  };

  const pos1 = getPositionFromColorAndLightness(color1);
  const pos2 = getPositionFromColorAndLightness(color2);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          onMouseDown={(e) => handleMouseDown(e)}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="rounded-full cursor-crosshair shadow-lg"
        />
        <div
          onMouseDown={(e) => handleMouseDown(e, 1)}
          className="absolute w-6 h-6 rounded-full border-3 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing z-10"
          style={{
            left: pos1.x,
            top: pos1.y,
            backgroundColor: color1,
            boxShadow: `0 0 0 3px white, 0 2px 8px rgba(0,0,0,0.3)`
          }}
        />
        <div
          onMouseDown={(e) => handleMouseDown(e, 2)}
          className="absolute w-6 h-6 rounded-full border-3 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing z-10"
          style={{
            left: pos2.x,
            top: pos2.y,
            backgroundColor: color2,
            boxShadow: `0 0 0 3px white, 0 2px 8px rgba(0,0,0,0.3)`
          }}
        />
      </div>
      {showLightnessSlider && (
        <div className="w-full space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Lightness</span>
            <span>{Math.round(lightness)}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="90"
            value={lightness}
            onChange={(e) => {
              const newLightness = Number(e.target.value);
              setLightness(newLightness);
              
              const hsl1 = hexToHsl(color1);
              const hsl2 = hexToHsl(color2);
              
              onColor1Change(hslToHex({ ...hsl1, l: newLightness }));
              onColor2Change(hslToHex({ ...hsl2, l: newLightness }));
            }}
            className="w-full h-2 bg-gradient-to-r from-gray-800 via-gray-400 to-white rounded-lg appearance-none cursor-pointer"
          />
        </div>
      )}
    </div>
  );
}
