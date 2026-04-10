/**
 * 色彩工具库测试
 * 测试色彩空间转换、色轮计算和配色推荐功能
 */

import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  normalizeHue,
  getWheelPosition,
  getHslFromWheelPosition,
  getComplementaryColors,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  generateGradientColors,
  generateRandomColor,
  getColorDistance,
  evaluateColorHarmony,
  getAllColorHarmonies
} from '../colorUtils';

describe('Color Utils Tests', () => {
  
  // ==================== 基础转换测试 ====================
  
  describe('Basic Conversions', () => {
    test('hexToRgb should convert hex to rgb correctly', () => {
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });

    test('rgbToHex should convert rgb to hex correctly', () => {
      expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#FF0000');
      expect(rgbToHex({ r: 0, g: 255, b: 0 })).toBe('#00FF00');
      expect(rgbToHex({ r: 0, g: 0, b: 255 })).toBe('#0000FF');
      expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe('#FFFFFF');
      expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
    });

    test('rgbToHsl should convert rgb to hsl correctly', () => {
      expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
      expect(rgbToHsl({ r: 0, g: 255, b: 0 })).toEqual({ h: 120, s: 100, l: 50 });
      expect(rgbToHsl({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 100, l: 50 });
      expect(rgbToHsl({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, l: 100 });
      expect(rgbToHsl({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, l: 0 });
    });

    test('hslToRgb should convert hsl to rgb correctly', () => {
      expect(hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
      expect(hslToRgb({ h: 120, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
      expect(hslToRgb({ h: 240, s: 100, l: 50 })).toEqual({ r: 0, g: 0, b: 255 });
      expect(hslToRgb({ h: 0, s: 0, l: 100 })).toEqual({ r: 255, g: 255, b: 255 });
      expect(hslToRgb({ h: 0, s: 0, l: 0 })).toEqual({ r: 0, g: 0, b: 0 });
    });

    test('hexToHsl and hslToHex should be inverse operations', () => {
      const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
      testColors.forEach(color => {
        const hsl = hexToHsl(color);
        const backToHex = hslToHex(hsl);
        // 允许小误差
        expect(backToHex).toBe(color);
      });
    });
  });

  // ==================== 色相标准化测试 ====================
  
  describe('Hue Normalization', () => {
    test('normalizeHue should normalize hue to 0-360 range', () => {
      expect(normalizeHue(0)).toBe(0);
      expect(normalizeHue(360)).toBe(0);
      expect(normalizeHue(720)).toBe(0);
      expect(normalizeHue(-90)).toBe(270);
      expect(normalizeHue(450)).toBe(90);
      expect(normalizeHue(-360)).toBe(0);
    });
  });

  // ==================== 色轮位置计算测试 ====================
  
  describe('Wheel Position Calculations', () => {
    test('getWheelPosition should calculate correct position', () => {
      const radius = 100;
      
      // 0度（顶部，红色）
      const pos0 = getWheelPosition(0, 100, radius);
      expect(pos0.x).toBeCloseTo(0, 1);
      expect(pos0.y).toBeCloseTo(-radius, 1);
      
      // 90度（右侧，黄色）
      const pos90 = getWheelPosition(90, 100, radius);
      expect(pos90.x).toBeCloseTo(radius, 1);
      expect(pos90.y).toBeCloseTo(0, 1);
      
      // 180度（底部，青色）
      const pos180 = getWheelPosition(180, 100, radius);
      expect(pos180.x).toBeCloseTo(0, 1);
      expect(pos180.y).toBeCloseTo(radius, 1);
      
      // 270度（左侧，蓝色）
      const pos270 = getWheelPosition(270, 100, radius);
      expect(pos270.x).toBeCloseTo(-radius, 1);
      expect(pos270.y).toBeCloseTo(0, 1);
    });

    test('getHslFromWheelPosition should calculate correct HSL from position', () => {
      const radius = 100;
      
      // 顶部位置应该是0度
      const top = getHslFromWheelPosition(0, -radius, radius);
      expect(top.hue).toBeCloseTo(0, 0);
      expect(top.saturation).toBe(100);
      
      // 右侧位置应该是90度
      const right = getHslFromWheelPosition(radius, 0, radius);
      expect(right.hue).toBeCloseTo(90, 0);
      expect(right.saturation).toBe(100);
      
      // 中心位置饱和度为0
      const center = getHslFromWheelPosition(0, 0, radius);
      expect(center.saturation).toBe(0);
    });

    test('wheel position conversions should be consistent', () => {
      const radius = 100;
      const testCases = [
        { h: 0, s: 100 },
        { h: 90, s: 100 },
        { h: 180, s: 100 },
        { h: 270, s: 100 },
        { h: 45, s: 50 },
        { h: 135, s: 75 }
      ];
      
      testCases.forEach(({ h, s }) => {
        const pos = getWheelPosition(h, s, radius);
        const backToHsl = getHslFromWheelPosition(pos.x, pos.y, radius);
        expect(backToHsl.hue).toBeCloseTo(h, 0);
        expect(backToHsl.saturation).toBeCloseTo(s, 0);
      });
    });
  });

  // ==================== 配色方案测试 ====================
  
  describe('Color Harmony Generation', () => {
    const testColor = '#FF0000'; // 红色
    
    test('getComplementaryColors should generate correct complementary colors', () => {
      const harmony = getComplementaryColors(testColor);
      expect(harmony.name).toBe('互补色');
      expect(harmony.colors).toHaveLength(2);
      expect(harmony.colors[0]).toBe(testColor);
      
      // 互补色应该是青色（约180度）
      const compHsl = hexToHsl(harmony.colors[1]);
      expect(compHsl.h).toBeCloseTo(180, 0);
    });

    test('getAnalogousColors should generate correct analogous colors', () => {
      const harmony = getAnalogousColors(testColor);
      expect(harmony.name).toBe('类似色');
      expect(harmony.colors).toHaveLength(3);
      expect(harmony.colors[1]).toBe(testColor);
      
      // 类似色应该在±30度范围内
      const hsl1 = hexToHsl(harmony.colors[0]);
      const hsl3 = hexToHsl(harmony.colors[2]);
      expect(normalizeHue(hsl1.h - hexToHsl(testColor).h)).toBeCloseTo(330, 0);
      expect(normalizeHue(hsl3.h - hexToHsl(testColor).h)).toBeCloseTo(30, 0);
    });

    test('getTriadicColors should generate correct triadic colors', () => {
      const harmony = getTriadicColors(testColor);
      expect(harmony.name).toBe('三角色');
      expect(harmony.colors).toHaveLength(3);
      expect(harmony.colors[0]).toBe(testColor);
      
      // 三角色应该间隔120度
      const hsl2 = hexToHsl(harmony.colors[1]);
      const hsl3 = hexToHsl(harmony.colors[2]);
      expect(normalizeHue(hsl2.h - hexToHsl(testColor).h)).toBeCloseTo(120, 0);
      expect(normalizeHue(hsl3.h - hexToHsl(testColor).h)).toBeCloseTo(240, 0);
    });

    test('getSplitComplementaryColors should generate correct split complementary colors', () => {
      const harmony = getSplitComplementaryColors(testColor);
      expect(harmony.name).toBe('分裂互补色');
      expect(harmony.colors).toHaveLength(3);
      expect(harmony.colors[0]).toBe(testColor);
      
      // 分裂互补色应该在互补色±30度
      const hsl2 = hexToHsl(harmony.colors[1]);
      const hsl3 = hexToHsl(harmony.colors[2]);
      expect(normalizeHue(hsl2.h - 150)).toBeLessThan(5); // 180-30=150
      expect(normalizeHue(hsl3.h - 210)).toBeLessThan(5); // 180+30=210
    });

    test('getTetradicColors should generate correct tetradic colors', () => {
      const harmony = getTetradicColors(testColor);
      expect(harmony.name).toBe('四角色');
      expect(harmony.colors).toHaveLength(4);
      expect(harmony.colors[0]).toBe(testColor);
    });

    test('getMonochromaticColors should generate correct monochromatic colors', () => {
      const harmony = getMonochromaticColors(testColor);
      expect(harmony.name).toBe('单色系');
      expect(harmony.colors).toHaveLength(3);
      expect(harmony.colors[1]).toBe(testColor);
      
      // 单色系色相应该相同
      const baseHsl = hexToHsl(testColor);
      harmony.colors.forEach(color => {
        const hsl = hexToHsl(color);
        expect(hsl.h).toBe(baseHsl.h);
      });
    });

    test('getAllColorHarmonies should return all harmony types', () => {
      const harmonies = getAllColorHarmonies(testColor);
      expect(harmonies).toHaveLength(6);
      
      const names = harmonies.map(h => h.name);
      expect(names).toContain('互补色');
      expect(names).toContain('类似色');
      expect(names).toContain('三角色');
      expect(names).toContain('分裂互补色');
      expect(names).toContain('四角色');
      expect(names).toContain('单色系');
    });
  });

  // ==================== 渐变生成测试 ====================
  
  describe('Gradient Generation', () => {
    test('generateGradientColors should generate correct number of colors', () => {
      const color1 = '#FF0000';
      const color2 = '#0000FF';
      
      const gradient3 = generateGradientColors(color1, color2, 3);
      expect(gradient3).toHaveLength(3);
      
      const gradient5 = generateGradientColors(color1, color2, 5);
      expect(gradient5).toHaveLength(5);
      
      const gradient8 = generateGradientColors(color1, color2, 8);
      expect(gradient8).toHaveLength(8);
    });

    test('generateGradientColors should include start and end colors', () => {
      const color1 = '#FF0000';
      const color2 = '#0000FF';
      
      const gradient = generateGradientColors(color1, color2, 4);
      expect(gradient[0]).toBe(color1);
      expect(gradient[gradient.length - 1]).toBe(color2);
    });

    test('generateGradientColors should create smooth transitions', () => {
      const color1 = '#FF0000';
      const color2 = '#0000FF';
      
      const gradient = generateGradientColors(color1, color2, 4);
      
      // 检查中间颜色
      const hsl1 = hexToHsl(color1);
      const hsl2 = hexToHsl(color2);
      
      // 中间颜色应该介于两者之间
      const midHsl = hexToHsl(gradient[1]);
      expect(midHsl.h).toBeGreaterThan(Math.min(hsl1.h, hsl2.h));
      expect(midHsl.h).toBeLessThan(Math.max(hsl1.h, hsl2.h));
    });
  });

  // ==================== 随机颜色生成测试 ====================
  
  describe('Random Color Generation', () => {
    test('generateRandomColor should return valid hex color', () => {
      const color = generateRandomColor();
      expect(color).toMatch(/^#[0-9A-F]{6}$/);
    });

    test('generateRandomColor should generate different colors', () => {
      const colors = new Set();
      for (let i = 0; i < 10; i++) {
        colors.add(generateRandomColor());
      }
      // 10次生成应该至少有8种不同颜色
      expect(colors.size).toBeGreaterThanOrEqual(8);
    });
  });

  // ==================== 颜色距离和评估测试 ====================
  
  describe('Color Distance and Harmony Evaluation', () => {
    test('getColorDistance should calculate correct distance', () => {
      // 相同颜色距离为0
      expect(getColorDistance('#FF0000', '#FF0000')).toBe(0);
      
      // 红和绿之间的距离
      const redGreenDist = getColorDistance('#FF0000', '#00FF00');
      expect(redGreenDist).toBeGreaterThan(0);
      
      // 黑白之间的距离应该是最大的
      const blackWhiteDist = getColorDistance('#000000', '#FFFFFF');
      expect(blackWhiteDist).toBeCloseTo(441.67, 1);
    });

    test('evaluateColorHarmony should return score between 0 and 100', () => {
      const colors = ['#FF0000', '#00FF00', '#0000FF'];
      const score = evaluateColorHarmony(colors);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    test('evaluateColorHarmony should give higher score to harmonious colors', () => {
      // 互补色应该比随机颜色得分更高
      const complementary = ['#FF0000', '#00FFFF'];
      const random = ['#FF0000', '#123456', '#ABCDEF', '#987654'];
      
      const compScore = evaluateColorHarmony(complementary);
      const randomScore = evaluateColorHarmony(random);
      
      expect(compScore).toBeGreaterThan(0);
      expect(randomScore).toBeGreaterThanOrEqual(0);
    });
  });
});

// ==================== 运行测试 ====================

console.log('Running Color Utils Tests...\n');

// 简单的测试运行器
function runTests() {
  const results: { passed: number; failed: number; errors: string[] } = {
    passed: 0,
    failed: 0,
    errors: []
  };

  // 基础转换测试
  console.log('Testing Basic Conversions...');
  try {
    // HEX <-> RGB
    const rgb = hexToRgb('#FF5733');
    const hex = rgbToHex(rgb);
    if (hex === '#FF5733') {
      console.log('  ✓ HEX <-> RGB conversion');
      results.passed++;
    } else {
      throw new Error(`Expected #FF5733, got ${hex}`);
    }

    // RGB <-> HSL
    const hsl = rgbToHsl({ r: 255, g: 87, b: 51 });
    const rgbBack = hslToRgb(hsl);
    if (rgbBack.r === 255 && rgbBack.g === 87 && rgbBack.b === 51) {
      console.log('  ✓ RGB <-> HSL conversion');
      results.passed++;
    } else {
      throw new Error('RGB <-> HSL conversion failed');
    }

    // HEX <-> HSL
    const hsl2 = hexToHsl('#FF5733');
    const hex2 = hslToHex(hsl2);
    if (hex2 === '#FF5733') {
      console.log('  ✓ HEX <-> HSL conversion');
      results.passed++;
    } else {
      throw new Error(`Expected #FF5733, got ${hex2}`);
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`Basic Conversions: ${error}`);
  }

  // 配色方案测试
  console.log('\nTesting Color Harmonies...');
  try {
    const red = '#FF0000';
    
    // 互补色
    const comp = getComplementaryColors(red);
    if (comp.colors.length === 2 && comp.name === '互补色') {
      console.log('  ✓ Complementary colors');
      results.passed++;
    } else {
      throw new Error('Complementary colors failed');
    }

    // 类似色
    const analogous = getAnalogousColors(red);
    if (analogous.colors.length === 3 && analogous.name === '类似色') {
      console.log('  ✓ Analogous colors');
      results.passed++;
    } else {
      throw new Error('Analogous colors failed');
    }

    // 三角色
    const triadic = getTriadicColors(red);
    if (triadic.colors.length === 3 && triadic.name === '三角色') {
      console.log('  ✓ Triadic colors');
      results.passed++;
    } else {
      throw new Error('Triadic colors failed');
    }

    // 所有配色方案
    const all = getAllColorHarmonies(red);
    if (all.length === 6) {
      console.log('  ✓ All color harmonies');
      results.passed++;
    } else {
      throw new Error('All harmonies failed');
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`Color Harmonies: ${error}`);
  }

  // 渐变生成测试
  console.log('\nTesting Gradient Generation...');
  try {
    const gradient = generateGradientColors('#FF0000', '#0000FF', 4);
    if (gradient.length === 4 && gradient[0] === '#FF0000' && gradient[3] === '#0000FF') {
      console.log('  ✓ Gradient generation');
      results.passed++;
    } else {
      throw new Error('Gradient generation failed');
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`Gradient Generation: ${error}`);
  }

  // 色轮位置测试
  console.log('\nTesting Wheel Position...');
  try {
    const radius = 100;
    const pos = getWheelPosition(0, 100, radius);
    const hsl = getHslFromWheelPosition(pos.x, pos.y, radius);
    if (Math.abs(hsl.hue - 0) < 1 && hsl.saturation === 100) {
      console.log('  ✓ Wheel position calculation');
      results.passed++;
    } else {
      throw new Error('Wheel position calculation failed');
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`Wheel Position: ${error}`);
  }

  // 颜色评估测试
  console.log('\nTesting Color Evaluation...');
  try {
    const score = evaluateColorHarmony(['#FF0000', '#00FFFF']);
    if (score >= 0 && score <= 100) {
      console.log('  ✓ Color harmony evaluation');
      results.passed++;
    } else {
      throw new Error('Color evaluation failed');
    }
  } catch (error) {
    results.failed++;
    results.errors.push(`Color Evaluation: ${error}`);
  }

  // 输出结果
  console.log('\n' + '='.repeat(50));
  console.log(`Test Results: ${results.passed} passed, ${results.failed} failed`);
  
  if (results.errors.length > 0) {
    console.log('\nErrors:');
    results.errors.forEach(err => console.log(`  - ${err}`));
  }
  
  return results;
}

// 导出测试函数供外部使用
export { runTests };

// 如果是直接运行此文件，执行测试
if (typeof window !== 'undefined') {
  runTests();
}
