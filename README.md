# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and AI-powered color harmony recommendations.

## Features

- **Interactive Color Wheel**: Visual color selection with drag-and-drop support on a circular color wheel
- **Dual Selection Modes**:
  - **Free Selection Mode**: Manually select two colors on the color wheel and generate gradient color schemes
  - **Recommendation Mode**: Select a base color and get AI-recommended harmonious color combinations based on color theory
- **Color Harmony Algorithms**: Implements professional color theory including:
  - Complementary Colors (180° opposition)
  - Analogous Colors (±30° adjacency)
  - Triadic Colors (120° separation)
  - Split Complementary Colors
  - Tetradic Colors (rectangular scheme)
  - Monochromatic Colors
- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Gradient Generation**: Automatically generate smooth color transitions between selected colors
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Theory Implementation

This application implements scientifically-backed color harmony algorithms:

### Complementary Colors
Colors opposite each other on the color wheel (180° apart). Creates high contrast and vibrant looks.

### Analogous Colors
Colors adjacent to each other on the color wheel (±30°). Creates serene and comfortable designs.

### Triadic Colors
Three colors equally spaced around the color wheel (120° apart). Offers strong visual contrast while retaining harmony.

### Split Complementary Colors
A variation of complementary colors using the two colors adjacent to the complement. Provides high contrast with less tension.

### Tetradic Colors
Four colors arranged in two complementary pairs forming a rectangle. Offers rich and complex color schemes.

### Monochromatic Colors
Variations in lightness and saturation of a single hue. Creates a clean, elegant, and cohesive look.

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd gradient-background-gengrator

# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Available Scripts

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run ESLint
npm run lint

# Deploy to Cloudflare
npm run deploy

# Preview on Cloudflare runtime
npm run preview
```

## Testing

Run the built-in test suite to verify color utility functions:

```bash
# Start the development server
npm run dev

# Navigate to the test page
open http://localhost:3000/test
```

The test page includes:
- **Unit Tests**: Verify color space conversions (HEX ↔ RGB ↔ HSL)
- **Color Harmony Tests**: Validate all 6 color harmony algorithms
- **Interactive Color Wheel**: Test the color selection interface
- **Color Scheme Previews**: Visual demonstration of generated harmonies

### Manual Testing Checklist

1. **Color Wheel Interaction**
   - [ ] Click on color wheel to select colors
   - [ ] Drag color selectors to adjust hue/saturation
   - [ ] Switch between Free and Recommendation modes

2. **Free Selection Mode**
   - [ ] Select two different colors on the wheel
   - [ ] Click "Generate Gradient Colors" to create intermediate colors
   - [ ] Verify gradient preview updates correctly

3. **Recommendation Mode**
   - [ ] Select a base color
   - [ ] Choose different harmony types (Complementary, Analogous, etc.)
   - [ ] Verify recommended colors are mathematically correct

4. **SVG Generation**
   - [ ] Colors update the gradient preview in real-time
   - [ ] Download SVG button works correctly
   - [ ] API link generation is accurate

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for SVG generation
│   ├── test/
│   │   └── page.tsx          # Test page for color utilities
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main application page
├── components/
│   ├── ui/                   # UI components (Button, Card, Input)
│   └── ColorWheel.tsx        # Interactive color wheel component
├── hooks/
│   └── useGradientGenerator.tsx  # Gradient generation hook
├── lib/
│   ├── services/
│   │   └── gradientGenerator.ts  # SVG generation logic
│   ├── __tests__/
│   │   └── colorUtils.test.ts    # Unit tests for color utilities
│   ├── colorUtils.ts         # Color space conversions & harmony algorithms
│   ├── constants.ts          # Color presets
│   └── utils.ts              # Utility functions
```

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

### Example Response:
Returns an SVG image with the specified gradient.

## Color Utilities

The `colorUtils.ts` module provides comprehensive color manipulation functions:

### Color Space Conversions
- `hexToRgb(hex: string): RGB`
- `rgbToHex(rgb: RGB): string`
- `rgbToHsl(rgb: RGB): HSL`
- `hslToRgb(hsl: HSL): RGB`
- `hexToHsl(hex: string): HSL`
- `hslToHex(hsl: HSL): string`

### Color Wheel Calculations
- `getWheelPosition(hue, saturation, radius)` - Calculate position on color wheel
- `getHslFromWheelPosition(x, y, radius)` - Convert wheel position to HSL

### Color Harmony Generation
- `getComplementaryColors(baseColor)` - 180° opposition
- `getAnalogousColors(baseColor)` - ±30° adjacency
- `getTriadicColors(baseColor)` - 120° separation
- `getSplitComplementaryColors(baseColor)` - Split complement
- `getTetradicColors(baseColor)` - Rectangular scheme
- `getMonochromaticColors(baseColor)` - Single hue variations
- `getAllColorHarmonies(baseColor)` - All harmonies at once

### Utility Functions
- `generateGradientColors(color1, color2, steps)` - Create smooth transitions
- `generateRandomColor()` - Generate random vibrant colors
- `evaluateColorHarmony(colors)` - Score color combinations
- `getColorDistance(color1, color2)` - Calculate color difference

## Technologies Used

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Deployment**: Cloudflare Pages

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs) - Next.js features and API
- [Color Theory Basics](https://en.wikipedia.org/wiki/Color_theory) - Understanding color harmonies
- [HSL Color Space](https://en.wikipedia.org/wiki/HSL_and_HSV) - Technical details on HSL
