export interface HSLColor {
  h: number;
  s: number;
  l: number;
}

export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RGBColor {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return { r, g, b };
}

export function rgbToHex({ r, g, b }: RGBColor): string {
  const toHex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl({ r, g, b }: RGBColor): HSLColor {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: HSLColor): RGBColor {
  h /= 360;
  s /= 100;
  l /= 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

export function hexToHsl(hex: string): HSLColor {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSLColor): string {
  return rgbToHex(hslToRgb(hsl));
}

export function getComplementary(hex: string): string {
  const hsl = hexToHsl(hex);
  hsl.h = (hsl.h + 180) % 360;
  return hslToHex(hsl);
}

export function getAnalogous(hex: string, count: number = 2): string[] {
  const hsl = hexToHsl(hex);
  const result: string[] = [];
  const step = 30;
  for (let i = 1; i <= count; i++) {
    const newHsl = { ...hsl, h: (hsl.h + step * i) % 360 };
    result.push(hslToHex(newHsl));
  }
  return result;
}

export function getTriadic(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ ...hsl, h: (hsl.h + 120) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 240) % 360 })
  ];
}

export function getSplitComplementary(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ ...hsl, h: (hsl.h + 150) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 210) % 360 })
  ];
}

export function getTetradic(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ ...hsl, h: (hsl.h + 60) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 180) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 240) % 360 })
  ];
}

export function getMonochromatic(hex: string, count: number = 4): string[] {
  const hsl = hexToHsl(hex);
  const result: string[] = [];
  const lightnessSteps = [0.2, 0.35, 0.5, 0.65, 0.8];
  const midIndex = Math.floor(lightnessSteps.length / 2);
  
  for (let i = 0; i < count; i++) {
    const offset = i - Math.floor(count / 2);
    let lightnessIndex = midIndex + offset;
    lightnessIndex = Math.max(0, Math.min(lightnessSteps.length - 1, lightnessIndex));
    
    const newL = Math.max(10, Math.min(90, hsl.l * lightnessSteps[lightnessIndex] / 0.5));
    result.push(hslToHex({ ...hsl, l: newL }));
  }
  return result;
}

export interface ColorRecommendation {
  name: string;
  colors: string[];
}

export function getColorRecommendations(hex: string): ColorRecommendation[] {
  return [
    { name: 'Complementary', colors: [getComplementary(hex)] },
    { name: 'Analogous', colors: getAnalogous(hex) },
    { name: 'Triadic', colors: getTriadic(hex) },
    { name: 'Split Complementary', colors: getSplitComplementary(hex) },
    { name: 'Monochromatic', colors: getMonochromatic(hex) }
  ];
}

export function getBestColorCombination(hex: string): string {
  const recommendations = getColorRecommendations(hex);
  
  for (const rec of recommendations) {
    if (rec.name === 'Complementary' && rec.colors.length > 0) {
      return rec.colors[0];
    }
  }
  
  return getComplementary(hex);
}

export function getColorFromPosition(angle: number, saturation: number = 100, lightness: number = 50): string {
  return hslToHex({ h: angle, s: saturation, l: lightness });
}

export function getPositionFromColor(hex: string): { angle: number; saturation: number; lightness: number } {
  const hsl = hexToHsl(hex);
  return { angle: hsl.h, saturation: hsl.s, lightness: hsl.l };
}
