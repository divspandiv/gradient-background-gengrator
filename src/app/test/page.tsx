'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ColorWheel } from '@/components/ColorWheel';
import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  getComplementaryColors,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  getAllColorHarmonies,
  generateGradientColors,
  evaluateColorHarmony,
  generateRandomColor
} from '@/lib/colorUtils';
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react';

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
}

export default function TestPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [wheelColors, setWheelColors] = useState(['#5135FF', '#FF5828']);
  const [isRunning, setIsRunning] = useState(false);

  const runTests = () => {
    setIsRunning(true);
    const testResults: TestResult[] = [];

    // 测试1: HEX <-> RGB 转换
    try {
      const testHex = '#FF5733';
      const rgb = hexToRgb(testHex);
      const hex = rgbToHex(rgb);
      testResults.push({
        name: 'HEX ↔ RGB 转换',
        passed: hex === testHex,
        message: hex === testHex ? `✓ ${testHex} ↔ RGB 成功` : `✗ 期望 ${testHex}, 得到 ${hex}`
      });
    } catch (error) {
      testResults.push({
        name: 'HEX ↔ RGB 转换',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试2: RGB <-> HSL 转换
    try {
      const testRgb = { r: 255, g: 87, b: 51 };
      const hsl = rgbToHsl(testRgb);
      const rgb = hslToRgb(hsl);
      testResults.push({
        name: 'RGB ↔ HSL 转换',
        passed: rgb.r === testRgb.r && rgb.g === testRgb.g && rgb.b === testRgb.b,
        message: `✓ RGB(${testRgb.r}, ${testRgb.g}, ${testRgb.b}) ↔ HSL 成功`
      });
    } catch (error) {
      testResults.push({
        name: 'RGB ↔ HSL 转换',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试3: HEX <-> HSL 转换
    try {
      const testHex = '#00FF00';
      const hsl = hexToHsl(testHex);
      const hex = hslToHex(hsl);
      testResults.push({
        name: 'HEX ↔ HSL 转换',
        passed: hex === testHex,
        message: hex === testHex ? `✓ ${testHex} ↔ HSL 成功` : `✗ 期望 ${testHex}, 得到 ${hex}`
      });
    } catch (error) {
      testResults.push({
        name: 'HEX ↔ HSL 转换',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试4: 互补色生成
    try {
      const red = '#FF0000';
      const harmony = getComplementaryColors(red);
      testResults.push({
        name: '互补色生成',
        passed: harmony.colors.length === 2 && harmony.name === '互补色',
        message: `✓ 从 ${red} 生成互补色: ${harmony.colors.join(', ')}`
      });
    } catch (error) {
      testResults.push({
        name: '互补色生成',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试5: 类似色生成
    try {
      const blue = '#0000FF';
      const harmony = getAnalogousColors(blue);
      testResults.push({
        name: '类似色生成',
        passed: harmony.colors.length === 3 && harmony.name === '类似色',
        message: `✓ 从 ${blue} 生成类似色: ${harmony.colors.join(', ')}`
      });
    } catch (error) {
      testResults.push({
        name: '类似色生成',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试6: 三角色生成
    try {
      const green = '#00FF00';
      const harmony = getTriadicColors(green);
      testResults.push({
        name: '三角色生成',
        passed: harmony.colors.length === 3 && harmony.name === '三角色',
        message: `✓ 从 ${green} 生成三角色: ${harmony.colors.join(', ')}`
      });
    } catch (error) {
      testResults.push({
        name: '三角色生成',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试7: 分裂互补色生成
    try {
      const orange = '#FFA500';
      const harmony = getSplitComplementaryColors(orange);
      testResults.push({
        name: '分裂互补色生成',
        passed: harmony.colors.length === 3 && harmony.name === '分裂互补色',
        message: `✓ 从 ${orange} 生成分裂互补色: ${harmony.colors.join(', ')}`
      });
    } catch (error) {
      testResults.push({
        name: '分裂互补色生成',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试8: 四角色生成
    try {
      const purple = '#800080';
      const harmony = getTetradicColors(purple);
      testResults.push({
        name: '四角色生成',
        passed: harmony.colors.length === 4 && harmony.name === '四角色',
        message: `✓ 从 ${purple} 生成四角色: ${harmony.colors.join(', ')}`
      });
    } catch (error) {
      testResults.push({
        name: '四角色生成',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试9: 单色系生成
    try {
      const cyan = '#00FFFF';
      const harmony = getMonochromaticColors(cyan);
      testResults.push({
        name: '单色系生成',
        passed: harmony.colors.length === 3 && harmony.name === '单色系',
        message: `✓ 从 ${cyan} 生成单色系: ${harmony.colors.join(', ')}`
      });
    } catch (error) {
      testResults.push({
        name: '单色系生成',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试10: 所有配色方案
    try {
      const pink = '#FF69B4';
      const harmonies = getAllColorHarmonies(pink);
      testResults.push({
        name: '所有配色方案',
        passed: harmonies.length === 6,
        message: `✓ 从 ${pink} 生成 ${harmonies.length} 种配色方案`
      });
    } catch (error) {
      testResults.push({
        name: '所有配色方案',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试11: 渐变生成
    try {
      const gradient = generateGradientColors('#FF0000', '#0000FF', 5);
      testResults.push({
        name: '渐变色生成',
        passed: gradient.length === 5 && gradient[0] === '#FF0000' && gradient[4] === '#0000FF',
        message: `✓ 生成 ${gradient.length} 色渐变: ${gradient.join(' → ')}`
      });
    } catch (error) {
      testResults.push({
        name: '渐变色生成',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试12: 配色评估
    try {
      const score = evaluateColorHarmony(['#FF0000', '#00FFFF']);
      testResults.push({
        name: '配色评估',
        passed: score >= 0 && score <= 100,
        message: `✓ 互补色配色评分: ${score}/100`
      });
    } catch (error) {
      testResults.push({
        name: '配色评估',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    // 测试13: 随机颜色生成
    try {
      const randomColors = Array.from({ length: 5 }, generateRandomColor);
      const allValid = randomColors.every(c => /^#[0-9A-F]{6}$/.test(c));
      testResults.push({
        name: '随机颜色生成',
        passed: allValid,
        message: `✓ 生成 5 个随机颜色: ${randomColors.join(', ')}`
      });
    } catch (error) {
      testResults.push({
        name: '随机颜色生成',
        passed: false,
        message: `✗ 错误: ${error}`
      });
    }

    setResults(testResults);
    setIsRunning(false);
  };

  useEffect(() => {
    runTests();
  }, []);

  const passedCount = results.filter(r => r.passed).length;
  const failedCount = results.filter(r => !r.passed).length;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">色彩工具测试</h1>
          <p className="text-muted-foreground">
            测试色彩空间转换、色轮计算和配色推荐功能
          </p>
        </div>

        {/* 测试结果概览 */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">测试结果</h2>
            <Button
              onClick={runTests}
              disabled={isRunning}
              variant="outline"
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
              重新测试
            </Button>
          </div>
          
          <div className="flex gap-4 mb-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="font-medium">通过: {passedCount}</span>
            </div>
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-500" />
              <span className="font-medium">失败: {failedCount}</span>
            </div>
          </div>

          <div className="space-y-2">
            {results.map((result, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg flex items-start gap-3 ${
                  result.passed ? 'bg-green-50 dark:bg-green-950/20' : 'bg-red-50 dark:bg-red-950/20'
                }`}
              >
                {result.passed ? (
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                )}
                <div>
                  <div className="font-medium">{result.name}</div>
                  <div className="text-sm text-muted-foreground">{result.message}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* 色轮组件测试 */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">色轮组件测试</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <ColorWheel
                initialColors={wheelColors}
                onColorsChange={setWheelColors}
                maxColors={8}
              />
            </div>
            <div className="space-y-4">
              <h3 className="font-medium">当前选中的颜色:</h3>
              <div className="flex flex-wrap gap-2">
                {wheelColors.map((color, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border"
                  >
                    <div
                      className="w-6 h-6 rounded-full border"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-mono text-sm">{color}</span>
                  </div>
                ))}
              </div>
              
              <div className="pt-4 border-t">
                <h3 className="font-medium mb-2">生成的渐变预览:</h3>
                <div
                  className="h-20 rounded-lg border"
                  style={{
                    background: `linear-gradient(90deg, ${wheelColors.join(', ')})`
                  }}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* 配色方案预览 */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">配色方案预览</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {wheelColors.length > 0 && getAllColorHarmonies(wheelColors[0]).map((harmony, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-2">
                <h3 className="font-medium">{harmony.name}</h3>
                <p className="text-xs text-muted-foreground">{harmony.description}</p>
                <div className="flex rounded-lg overflow-hidden border h-12">
                  {harmony.colors.map((color, idx) => (
                    <div
                      key={idx}
                      className="flex-1"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-1">
                  {harmony.colors.map((color, idx) => (
                    <span key={idx} className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
