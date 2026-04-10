'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  hexToHsl,
  hslToHex,
  getWheelPosition,
  getHslFromWheelPosition,
  getAllColorHarmonies,
  generateGradientColors,
  ColorHarmony,
  HSL
} from '@/lib/colorUtils';
import { Palette, Sparkles, MousePointer2, Wand2 } from 'lucide-react';

type SelectionMode = 'free' | 'recommend';

interface ColorWheelProps {
  initialColors?: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
}

export function ColorWheel({
  initialColors = ['#5135FF', '#FF5828'],
  onColorsChange,
  maxColors = 8
}: ColorWheelProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [colors, setColors] = useState<string[]>(initialColors.slice(0, 2));
  const [selectedHarmony, setSelectedHarmony] = useState<string | null>(null);
  const [harmonies, setHarmonies] = useState<ColorHarmony[]>([]);
  const [activeColorIndex, setActiveColorIndex] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  
  const wheelRef = useRef<HTMLDivElement>(null);
  const wheelRadius = 120;
  // 使用 ref 来跟踪是否是外部更新，避免死循环
  const isExternalUpdate = useRef(false);
  const prevInitialColors = useRef(initialColors);

  // 监听 initialColors 变化，同步更新内部状态（用于 Preset 切换）
  useEffect(() => {
    const newColors = initialColors.slice(0, 2);
    const currentColors = colors.slice(0, 2);
    
    // 只有当 initialColors 真正变化时才更新，避免死循环
    if (JSON.stringify(newColors) !== JSON.stringify(prevInitialColors.current.slice(0, 2))) {
      prevInitialColors.current = initialColors;
      isExternalUpdate.current = true;
      setColors(newColors);
    }
  }, [initialColors]);

  // 当颜色变化时通知父组件
  useEffect(() => {
    // 如果是外部更新导致的颜色变化，不触发回调
    if (isExternalUpdate.current) {
      isExternalUpdate.current = false;
      return;
    }
    onColorsChange(colors);
  }, [colors, onColorsChange]);

  // 生成配色推荐
  useEffect(() => {
    if (mode === 'recommend' && colors.length > 0) {
      const baseColor = colors[0];
      const allHarmonies = getAllColorHarmonies(baseColor);
      setHarmonies(allHarmonies);
      
      // 默认选择互补色
      if (!selectedHarmony) {
        setSelectedHarmony('互补色');
        applyHarmony(allHarmonies[0]);
      }
    }
  }, [mode, colors[0]]);

  // 应用配色方案
  const applyHarmony = useCallback((harmony: ColorHarmony) => {
    const newColors = harmony.colors.slice(0, maxColors);
    setColors(newColors);
    setSelectedHarmony(harmony.name);
  }, [maxColors]);

  // 获取色轮上的位置
  const getColorPosition = useCallback((color: string, index: number) => {
    const hsl = hexToHsl(color);
    const pos = getWheelPosition(hsl.h, hsl.s, wheelRadius);
    return {
      left: wheelRadius + pos.x,
      top: wheelRadius + pos.y,
      color,
      index
    };
  }, []);

  // 处理色轮点击/拖拽
  const handleWheelInteraction = useCallback((clientX: number, clientY: number) => {
    if (!wheelRef.current) return;

    const rect = wheelRef.current.getBoundingClientRect();
    const centerX = rect.left + wheelRadius;
    const centerY = rect.top + wheelRadius;
    
    const x = clientX - centerX;
    const y = clientY - centerY;
    
    const { hue, saturation } = getHslFromWheelPosition(x, y, wheelRadius);
    const lightness = 50; // 固定亮度为50%
    const newColor = hslToHex({ h: hue, s: saturation, l: lightness });

    if (mode === 'free') {
      // 自由选择模式：更新当前激活的颜色
      const newColors = [...colors];
      newColors[activeColorIndex] = newColor;
      setColors(newColors);
    } else {
      // 推荐模式：更新基础颜色并重新生成推荐
      const newColors = [newColor];
      setColors(newColors);
    }
  }, [colors, activeColorIndex, mode, wheelRadius]);

  // 鼠标事件处理
  const handleMouseDown = (e: React.MouseEvent, index: number) => {
    e.preventDefault();
    setActiveColorIndex(index);
    setIsDragging(true);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      handleWheelInteraction(e.clientX, e.clientY);
    }
  }, [isDragging, handleWheelInteraction]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // 添加全局鼠标事件监听
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // 切换模式
  const handleModeChange = (newMode: SelectionMode) => {
    setMode(newMode);
    if (newMode === 'recommend' && colors.length > 0) {
      // 切换到推荐模式时，以第一个颜色为基础
      const baseColor = colors[0];
      const allHarmonies = getAllColorHarmonies(baseColor);
      setHarmonies(allHarmonies);
      setSelectedHarmony('互补色');
      applyHarmony(allHarmonies[0]);
    }
  };

  // 生成渐变色
  const generateGradient = () => {
    if (colors.length >= 2) {
      const gradientColors = generateGradientColors(colors[0], colors[1], 4);
      setColors(gradientColors);
    }
  };

  // 交换两种颜色
  const swapColors = () => {
    if (colors.length >= 2) {
      const newColors = [...colors];
      [newColors[0], newColors[1]] = [newColors[1], newColors[0]];
      setColors(newColors);
    }
  };

  return (
    <div className="space-y-6">
      {/* 模式切换 */}
      <div className="flex gap-2 p-1 bg-muted rounded-lg">
        <Button
          variant={mode === 'free' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => handleModeChange('free')}
          className="flex-1 gap-2"
        >
          <MousePointer2 className="w-4 h-4" />
          自由选择
        </Button>
        <Button
          variant={mode === 'recommend' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => handleModeChange('recommend')}
          className="flex-1 gap-2"
        >
          <Wand2 className="w-4 h-4" />
          推荐选择
        </Button>
      </div>

      {/* 色轮区域 */}
      <div className="flex flex-col items-center gap-6">
        <div
          ref={wheelRef}
          className="relative cursor-crosshair select-none"
          style={{ width: wheelRadius * 2, height: wheelRadius * 2 }}
          onClick={(e) => handleWheelInteraction(e.clientX, e.clientY)}
        >
          {/* 色轮背景 */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(
                from 0deg,
                hsl(0, 100%, 50%),
                hsl(60, 100%, 50%),
                hsl(120, 100%, 50%),
                hsl(180, 100%, 50%),
                hsl(240, 100%, 50%),
                hsl(300, 100%, 50%),
                hsl(360, 100%, 50%)
              )`
            }}
          />
          
          {/* 饱和度渐变遮罩 */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle, transparent 0%, rgba(128, 128, 128, 0.3) 100%)`
            }}
          />
          
          {/* 中心白色圆点 */}
          <div
            className="absolute rounded-full bg-white border-2 border-gray-300"
            style={{
              width: 16,
              height: 16,
              left: wheelRadius - 8,
              top: wheelRadius - 8
            }}
          />

          {/* 颜色选择点 */}
          {colors.slice(0, 2).map((color, index) => {
            const pos = getColorPosition(color, index);
            return (
              <div
                key={index}
                className={cn(
                  "absolute w-6 h-6 rounded-full border-3 cursor-move transition-transform hover:scale-110",
                  activeColorIndex === index ? "border-white shadow-lg scale-110 z-10" : "border-gray-200"
                )}
                style={{
                  backgroundColor: color,
                  left: pos.left - 12,
                  top: pos.top - 12,
                  boxShadow: `0 2px 8px ${color}80`
                }}
                onMouseDown={(e) => handleMouseDown(e, index)}
              />
            );
          })}
        </div>

        {/* 当前选中的颜色显示 */}
        <div className="flex items-center gap-4">
          {colors.slice(0, 2).map((color, index) => (
            <button
              key={index}
              onClick={() => setActiveColorIndex(index)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all",
                activeColorIndex === index
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              <div
                className="w-6 h-6 rounded-full border border-gray-200"
                style={{ backgroundColor: color }}
              />
              <span className="font-mono text-sm">{color.toUpperCase()}</span>
            </button>
          ))}
          
          {mode === 'free' && colors.length >= 2 && (
            <Button
              variant="outline"
              size="sm"
              onClick={swapColors}
              className="gap-1"
            >
              <Sparkles className="w-3 h-3" />
              交换
            </Button>
          )}
        </div>

        {/* 生成渐变按钮 */}
        {mode === 'free' && colors.length >= 2 && (
          <Button
            variant="outline"
            onClick={generateGradient}
            className="gap-2"
          >
            <Palette className="w-4 h-4" />
            生成渐变色系
          </Button>
        )}
      </div>

      {/* 推荐模式的配色方案列表 */}
      {mode === 'recommend' && harmonies.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">配色方案推荐</h3>
          <div className="grid grid-cols-1 gap-2">
            {harmonies.map((harmony) => (
              <button
                key={harmony.name}
                onClick={() => applyHarmony(harmony)}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border-2 transition-all text-left",
                  selectedHarmony === harmony.name
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                {/* 配色预览 */}
                <div className="flex rounded-lg overflow-hidden border border-gray-200">
                  {harmony.colors.map((color, idx) => (
                    <div
                      key={idx}
                      className="w-8 h-8"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                
                {/* 配色信息 */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{harmony.name}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {harmony.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 模式说明 */}
      <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
        {mode === 'free' ? (
          <p>
            <strong>自由选择模式：</strong>在色轮上点击或拖拽来选择两种颜色。
            您可以生成渐变色系来创建更丰富的配色。
          </p>
        ) : (
          <p>
            <strong>推荐选择模式：</strong>在色轮上选择一个基础颜色，
            系统会基于色彩理论为您推荐最佳的配色方案。
          </p>
        )}
      </div>
    </div>
  );
}
