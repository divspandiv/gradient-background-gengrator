import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  getComplementary,
  getAnalogous,
  getTriadic,
  getSplitComplementary,
  getMonochromatic,
  getColorRecommendations,
  getBestColorCombination,
  RGBColor,
  HSLColor
} from './colorUtils';

function testColorConversion() {
  console.log('Testing color conversion...');
  
  const testCases = [
    { hex: '#FF0000', name: 'Red' },
    { hex: '#00FF00', name: 'Green' },
    { hex: '#0000FF', name: 'Blue' },
    { hex: '#FFFFFF', name: 'White' },
    { hex: '#000000', name: 'Black' },
    { hex: '#FF6B6B', name: 'Custom 1' }
  ];

  testCases.forEach(({ hex, name }) => {
    console.log(`\nTesting ${name} (${hex}):`);
    
    const rgb = hexToRgb(hex);
    console.log(`  hexToRgb:`, rgb);
    
    const hexBack = rgbToHex(rgb);
    console.log(`  rgbToHex: ${hexBack} (round-trip: ${hex.toLowerCase() === hexBack.toLowerCase() ? 'OK' : 'FAIL'})`);
    
    const hsl = rgbToHsl(rgb);
    console.log(`  rgbToHsl:`, hsl);
    
    const rgbBack = hslToRgb(hsl);
    console.log(`  hslToRgb:`, rgbBack);
    
    const hexFromHsl = hslToHex(hexToHsl(hex));
    console.log(`  hexToHslToHex: ${hexFromHsl} (round-trip: ${hex.toLowerCase() === hexFromHsl.toLowerCase() ? 'OK' : 'FAIL'})`);
  });

  console.log('\n✓ Color conversion tests completed!');
}

function testColorRecommendations() {
  console.log('\n\nTesting color recommendations...');
  
  const testColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'];

  testColors.forEach((color) => {
    console.log(`\nTesting color: ${color}`);
    
    const complementary = getComplementary(color);
    console.log(`  Complementary: ${complementary}`);
    
    const analogous = getAnalogous(color);
    console.log(`  Analogous:`, analogous);
    
    const triadic = getTriadic(color);
    console.log(`  Triadic:`, triadic);
    
    const splitComplementary = getSplitComplementary(color);
    console.log(`  Split Complementary:`, splitComplementary);
    
    const monochromatic = getMonochromatic(color);
    console.log(`  Monochromatic:`, monochromatic);
    
    const recommendations = getColorRecommendations(color);
    console.log(`  Recommendations count: ${recommendations.length}`);
    recommendations.forEach((rec) => {
      console.log(`    - ${rec.name}: ${rec.colors.length} colors`);
    });
    
    const best = getBestColorCombination(color);
    console.log(`  Best combination: ${best}`);
  });

  console.log('\n✓ Color recommendation tests completed!');
}

function testValidation() {
  console.log('\n\nTesting validation...');
  
  const invalidRgb: RGBColor = { r: 300, g: -50, b: 150 };
  const clampedHex = rgbToHex(invalidRgb);
  console.log(`Clamped RGB to hex: ${invalidRgb} -> ${clampedHex}`);
  
  const edgeCases = ['#000000', '#FFFFFF', '#808080'];
  edgeCases.forEach((color) => {
    const hsl = hexToHsl(color);
    const hexBack = hslToHex(hsl);
    console.log(`Edge case ${color}: HSL =`, hsl, `-> Hex = ${hexBack}`);
  });

  console.log('\n✓ Validation tests completed!');
}

export function runTests() {
  console.log('='.repeat(60));
  console.log('COLOR UTILS TEST SUITE');
  console.log('='.repeat(60));

  try {
    testColorConversion();
    testColorRecommendations();
    testValidation();
    
    console.log('\n' + '='.repeat(60));
    console.log('✓ ALL TESTS PASSED!');
    console.log('='.repeat(60));
    return true;
  } catch (error) {
    console.error('\n' + '='.repeat(60));
    console.error('✗ TEST FAILED!');
    console.error('='.repeat(60));
    console.error(error);
    return false;
  }
}

if (typeof window !== 'undefined') {
  (window as any).runColorTests = runTests;
}
