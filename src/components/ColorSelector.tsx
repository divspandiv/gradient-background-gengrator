'use client';

import { useState } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  getColorRecommendations, 
  getBestColorCombination,
  ColorRecommendation 
} from '@/lib/colorUtils';
import { Palette, Sparkles, Layers, Zap } from 'lucide-react';

type SelectorMode = 'free' | 'recommend';

interface ColorSelectorProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
}

export function ColorSelector({ colors, onColorsChange }: ColorSelectorProps) {
  const [mode, setMode] = useState<SelectorMode>('free');
  const [selectedBaseColor, setSelectedBaseColor] = useState<string>(colors[0] || '#5135FF');
  const [selectedRecommendations, setSelectedRecommendations] = useState<ColorRecommendation[]>([]);

  const color1 = colors[0] || '#5135FF';
  const color2 = colors[1] || '#FF5828';

  const handleColor1Change = (newColor: string) => {
    const newColors = [...colors];
    newColors[0] = newColor;
    onColorsChange(newColors);
  };

  const handleColor2Change = (newColor: string) => {
    const newColors = [...colors];
    if (newColors.length < 2) {
      newColors.push(newColor);
    } else {
      newColors[1] = newColor;
    }
    onColorsChange(newColors);
  };

  const handleBaseColorSelect = (color: string) => {
    setSelectedBaseColor(color);
    handleColor1Change(color);
    setSelectedRecommendations(getColorRecommendations(color));
  };

  const applyRecommendation = (recommendation: ColorRecommendation) => {
    if (recommendation.colors.length > 0) {
      const newColors = [...colors];
      newColors[0] = selectedBaseColor;
      newColors[1] = recommendation.colors[0];
      onColorsChange(newColors);
    }
  };

  const applyBestCombination = () => {
    const bestColor = getBestColorCombination(selectedBaseColor);
    const newColors = [...colors];
    newColors[0] = selectedBaseColor;
    newColors[1] = bestColor;
    onColorsChange(newColors);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <Palette className="w-5 h-5 text-primary" />
        <h2 className="font-display font-semibold text-lg">Color Selection</h2>
      </div>

      <div className="flex gap-2">
        <Button
          variant={mode === 'free' ? 'default' : 'outline'}
          onClick={() => setMode('free')}
          className="flex-1"
        >
          <Layers className="w-4 h-4 mr-2" />
          Free Mode
        </Button>
        <Button
          variant={mode === 'recommend' ? 'default' : 'outline'}
          onClick={() => setMode('recommend')}
          className="flex-1"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Recommend Mode
        </Button>
      </div>

      {mode === 'free' && (
        <div className="space-y-6">
          <ColorWheel
            color1={color1}
            color2={color2}
            onColor1Change={handleColor1Change}
            onColor2Change={handleColor2Change}
            size={280}
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Color 1</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color1}
                  onChange={(e) => handleColor1Change(e.target.value)}
                  className="w-12 h-10 p-1"
                />
                <Input
                  type="text"
                  value={color1.toUpperCase()}
                  onChange={(e) => handleColor1Change(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Color 2</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color2}
                  onChange={(e) => handleColor2Change(e.target.value)}
                  className="w-12 h-10 p-1"
                />
                <Input
                  type="text"
                  value={color2.toUpperCase()}
                  onChange={(e) => handleColor2Change(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
            </div>
          </div>

          <div className="h-16 rounded-xl border border-border overflow-hidden shadow-sm">
            <div 
              className="w-full h-full"
              style={{ background: `linear-gradient(135deg, ${color1}, ${color2})` }}
            />
          </div>
        </div>
      )}

      {mode === 'recommend' && (
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Select Base Color</label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={selectedBaseColor}
                onChange={(e) => handleBaseColorSelect(e.target.value)}
                className="w-16 h-12 p-1 rounded-lg"
              />
              <Input
                type="text"
                value={selectedBaseColor.toUpperCase()}
                onChange={(e) => handleBaseColorSelect(e.target.value)}
                className="font-mono text-sm flex-1"
              />
            </div>
          </div>

          <Button
            onClick={applyBestCombination}
            className="w-full bg-gradient-to-r from-primary to-chart-2 hover:from-primary/90 hover:to-chart-2/90"
          >
            <Zap className="w-4 h-4 mr-2" />
            Apply Best Combination
          </Button>

          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground">Color Harmony Recommendations</label>
            <div className="space-y-3">
              {getColorRecommendations(selectedBaseColor).map((rec, idx) => (
                <div
                  key={idx}
                  className="p-3 border border-border rounded-lg hover:border-primary cursor-pointer transition-colors"
                  onClick={() => applyRecommendation(rec)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{rec.name}</span>
                    <Button size="sm" variant="secondary" className="h-7 text-xs">
                      Apply
                    </Button>
                  </div>
                  <div className="flex gap-1">
                    <div 
                      className="flex-1 h-8 rounded-l-lg"
                      style={{ backgroundColor: selectedBaseColor }}
                    />
                    {rec.colors.map((color, colorIdx) => (
                      <div
                        key={colorIdx}
                        className={`flex-1 h-8 ${colorIdx === rec.colors.length - 1 ? 'rounded-r-lg' : ''}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
