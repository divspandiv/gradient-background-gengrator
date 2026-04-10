/**
 * 色彩工具库 - 提供色彩空间转换、色轮计算和配色推荐功能
 * 基于色彩理论：互补色、类似色、三角色、分裂互补色等
 */

export interface HSL {
  h: number; // 色相: 0-360
  s: number; // 饱和度: 0-100
  l: number; // 亮度: 0-100
}

export interface RGB {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

export interface ColorHarmony {
  name: string;
  colors: string[]; // HEX格式
  description: string;
}

/**
 * HEX 转 RGB
 */
export function hexToRgb(hex: string): RGB {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

/**
 * RGB 转 HEX
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

/**
 * RGB 转 HSL
 */
export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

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

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * HSL 转 RGB
 */
export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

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

/**
 * HEX 转 HSL
 */
export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

/**
 * HSL 转 HEX
 */
export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

/**
 * 标准化色相角度到 0-360
 */
export function normalizeHue(hue: number): number {
  let normalized = hue % 360;
  if (normalized < 0) normalized += 360;
  return normalized;
}

/**
 * 计算色轮上的位置坐标
 * @param hue 色相 (0-360)
 * @param saturation 饱和度 (0-100)
 * @param radius 色轮半径
 * @returns 相对于色轮中心的坐标 {x, y}
 */
export function getWheelPosition(
  hue: number,
  saturation: number,
  radius: number
): { x: number; y: number } {
  const angleRad = ((hue - 90) * Math.PI) / 180; // -90度使0度在顶部
  const distance = (saturation / 100) * radius;
  return {
    x: Math.cos(angleRad) * distance,
    y: Math.sin(angleRad) * distance
  };
}

/**
 * 从色轮坐标计算色相和饱和度
 * @param x 相对于中心的x坐标
 * @param y 相对于中心的y坐标
 * @param radius 色轮半径
 * @returns {hue, saturation}
 */
export function getHslFromWheelPosition(
  x: number,
  y: number,
  radius: number
): { hue: number; saturation: number } {
  const distance = Math.sqrt(x * x + y * y);
  const clampedDistance = Math.min(distance, radius);
  
  let angle = (Math.atan2(y, x) * 180) / Math.PI;
  angle = angle + 90; // 调整使0度在顶部
  
  return {
    hue: normalizeHue(angle),
    saturation: Math.round((clampedDistance / radius) * 100)
  };
}

/**
 * 生成互补色配色方案 (Complementary)
 * 色轮上相对的两种颜色 (180度)
 */
export function getComplementaryColors(baseColor: string): ColorHarmony {
  const hsl = hexToHsl(baseColor);
  const complementaryHue = normalizeHue(hsl.h + 180);
  
  return {
    name: '互补色',
    colors: [
      baseColor,
      hslToHex({ h: complementaryHue, s: hsl.s, l: hsl.l })
    ],
    description: '色轮上相对的两种颜色，形成强烈对比'
  };
}

/**
 * 生成类似色配色方案 (Analogous)
 * 色轮上相邻的颜色 (±30度)
 */
export function getAnalogousColors(baseColor: string): ColorHarmony {
  const hsl = hexToHsl(baseColor);
  
  return {
    name: '类似色',
    colors: [
      hslToHex({ h: normalizeHue(hsl.h - 30), s: hsl.s, l: hsl.l }),
      baseColor,
      hslToHex({ h: normalizeHue(hsl.h + 30), s: hsl.s, l: hsl.l })
    ],
    description: '色轮上相邻的颜色，形成和谐统一的效果'
  };
}

/**
 * 生成三角色配色方案 (Triadic)
 * 色轮上等距的三种颜色 (120度)
 */
export function getTriadicColors(baseColor: string): ColorHarmony {
  const hsl = hexToHsl(baseColor);
  
  return {
    name: '三角色',
    colors: [
      baseColor,
      hslToHex({ h: normalizeHue(hsl.h + 120), s: hsl.s, l: hsl.l }),
      hslToHex({ h: normalizeHue(hsl.h + 240), s: hsl.s, l: hsl.l })
    ],
    description: '色轮上等距的三种颜色，形成平衡且丰富的效果'
  };
}

/**
 * 生成分裂互补色配色方案 (Split Complementary)
 * 一种颜色与其互补色两侧的颜色
 */
export function getSplitComplementaryColors(baseColor: string): ColorHarmony {
  const hsl = hexToHsl(baseColor);
  const complementaryHue = hsl.h + 180;
  
  return {
    name: '分裂互补色',
    colors: [
      baseColor,
      hslToHex({ h: normalizeHue(complementaryHue - 30), s: hsl.s, l: hsl.l }),
      hslToHex({ h: normalizeHue(complementaryHue + 30), s: hsl.s, l: hsl.l })
    ],
    description: '一种颜色与其互补色两侧的颜色，对比强烈但不刺眼'
  };
}

/**
 * 生成四角色配色方案 (Tetradic/Rectangle)
 * 色轮上形成矩形的四种颜色
 */
export function getTetradicColors(baseColor: string): ColorHarmony {
  const hsl = hexToHsl(baseColor);
  
  return {
    name: '四角色',
    colors: [
      baseColor,
      hslToHex({ h: normalizeHue(hsl.h + 60), s: hsl.s, l: hsl.l }),
      hslToHex({ h: normalizeHue(hsl.h + 180), s: hsl.s, l: hsl.l }),
      hslToHex({ h: normalizeHue(hsl.h + 240), s: hsl.s, l: hsl.l })
    ],
    description: '色轮上形成矩形的四种颜色，丰富而平衡'
  };
}

/**
 * 生成单色系配色方案 (Monochromatic)
 * 同一色相的不同明度
 */
export function getMonochromaticColors(baseColor: string): ColorHarmony {
  const hsl = hexToHsl(baseColor);
  
  return {
    name: '单色系',
    colors: [
      hslToHex({ h: hsl.h, s: hsl.s, l: Math.max(20, hsl.l - 30) }),
      baseColor,
      hslToHex({ h: hsl.h, s: hsl.s, l: Math.min(80, hsl.l + 30) })
    ],
    description: '同一色相的不同明度，简洁而统一'
  };
}

/**
 * 获取所有配色推荐
 */
export function getAllColorHarmonies(baseColor: string): ColorHarmony[] {
  return [
    getComplementaryColors(baseColor),
    getAnalogousColors(baseColor),
    getTriadicColors(baseColor),
    getSplitComplementaryColors(baseColor),
    getTetradicColors(baseColor),
    getMonochromaticColors(baseColor)
  ];
}

/**
 * 根据两种颜色生成渐变配色
 * 在两种颜色之间插值生成中间色
 */
export function generateGradientColors(
  color1: string,
  color2: string,
  steps: number = 4
): string[] {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  const colors: string[] = [];
  
  for (let i = 0; i < steps; i++) {
    const ratio = i / (steps - 1);
    
    // 处理色相的环形特性
    let h1 = hsl1.h;
    let h2 = hsl2.h;
    
    // 选择最短路径
    if (Math.abs(h2 - h1) > 180) {
      if (h2 > h1) {
        h1 += 360;
      } else {
        h2 += 360;
      }
    }
    
    const h = normalizeHue(h1 + (h2 - h1) * ratio);
    const s = hsl1.s + (hsl2.s - hsl1.s) * ratio;
    const l = hsl1.l + (hsl2.l - hsl1.l) * ratio;
    
    colors.push(hslToHex({ h, s, l }));
  }
  
  return colors;
}

/**
 * 生成随机颜色
 */
export function generateRandomColor(): string {
  const h = Math.floor(Math.random() * 360);
  const s = Math.floor(Math.random() * 40) + 60; // 60-100% 饱和度
  const l = Math.floor(Math.random() * 40) + 30; // 30-70% 亮度
  return hslToHex({ h, s, l });
}

/**
 * 计算两种颜色之间的色差 (简化版)
 * 用于评估配色方案的对比度
 */
export function getColorDistance(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  // 欧几里得距离
  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
}

/**
 * 评估配色方案的质量
 * 返回一个分数 (0-100)，分数越高表示配色越和谐
 */
export function evaluateColorHarmony(colors: string[]): number {
  if (colors.length < 2) return 0;
  
  let totalDistance = 0;
  let pairCount = 0;
  
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      totalDistance += getColorDistance(colors[i], colors[j]);
      pairCount++;
    }
  }
  
  const avgDistance = totalDistance / pairCount;
  // 理想的平均距离在 200-400 之间
  const score = Math.max(0, 100 - Math.abs(avgDistance - 300) / 3);
  
  return Math.round(score);
}
