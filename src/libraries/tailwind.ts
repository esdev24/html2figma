// src/libraries/tailwind.ts
// TailwindCSS class mapper

import { ComputedStyles, LibraryType, RGBAColor } from '../types';
import { LibraryMapper } from './index';

export class TailwindMapper implements LibraryMapper {
    name = 'TailwindCSS';
    type: LibraryType = 'tailwind';

    // Tailwind spacing scale (0-96)
    private spacing: Record<string, number> = {
        '0': 0, 'px': 1, '0.5': 2, '1': 4, '1.5': 6, '2': 8, '2.5': 10, '3': 12, '3.5': 14, '4': 16,
        '5': 20, '6': 24, '7': 28, '8': 32, '9': 36, '10': 40, '11': 44, '12': 48, '14': 56, '16': 64,
        '20': 80, '24': 96, '28': 112, '32': 128, '36': 144, '40': 160, '44': 176, '48': 192,
        '52': 208, '56': 224, '60': 240, '64': 256, '72': 288, '80': 320, '96': 384,
    };

    // Tailwind color palette
    private colors: Record<string, Record<string, string>> = {
        slate: { '50': '#f8fafc', '100': '#f1f5f9', '200': '#e2e8f0', '300': '#cbd5e1', '400': '#94a3b8', '500': '#64748b', '600': '#475569', '700': '#334155', '800': '#1e293b', '900': '#0f172a' },
        gray: { '50': '#f9fafb', '100': '#f3f4f6', '200': '#e5e7eb', '300': '#d1d5db', '400': '#9ca3af', '500': '#6b7280', '600': '#4b5563', '700': '#374151', '800': '#1f2937', '900': '#111827' },
        red: { '50': '#fef2f2', '100': '#fee2e2', '200': '#fecaca', '300': '#fca5a5', '400': '#f87171', '500': '#ef4444', '600': '#dc2626', '700': '#b91c1c', '800': '#991b1b', '900': '#7f1d1d' },
        orange: { '50': '#fff7ed', '100': '#ffedd5', '200': '#fed7aa', '300': '#fdba74', '400': '#fb923c', '500': '#f97316', '600': '#ea580c', '700': '#c2410c', '800': '#9a3412', '900': '#7c2d12' },
        yellow: { '50': '#fefce8', '100': '#fef9c3', '200': '#fef08a', '300': '#fde047', '400': '#facc15', '500': '#eab308', '600': '#ca8a04', '700': '#a16207', '800': '#854d0e', '900': '#713f12' },
        green: { '50': '#f0fdf4', '100': '#dcfce7', '200': '#bbf7d0', '300': '#86efac', '400': '#4ade80', '500': '#22c55e', '600': '#16a34a', '700': '#15803d', '800': '#166534', '900': '#14532d' },
        blue: { '50': '#eff6ff', '100': '#dbeafe', '200': '#bfdbfe', '300': '#93c5fd', '400': '#60a5fa', '500': '#3b82f6', '600': '#2563eb', '700': '#1d4ed8', '800': '#1e40af', '900': '#1e3a8a' },
        indigo: { '50': '#eef2ff', '100': '#e0e7ff', '200': '#c7d2fe', '300': '#a5b4fc', '400': '#818cf8', '500': '#6366f1', '600': '#4f46e5', '700': '#4338ca', '800': '#3730a3', '900': '#312e81' },
        purple: { '50': '#faf5ff', '100': '#f3e8ff', '200': '#e9d5ff', '300': '#d8b4fe', '400': '#c084fc', '500': '#a855f7', '600': '#9333ea', '700': '#7e22ce', '800': '#6b21a8', '900': '#581c87' },
        pink: { '50': '#fdf2f8', '100': '#fce7f3', '200': '#fbcfe8', '300': '#f9a8d4', '400': '#f472b6', '500': '#ec4899', '600': '#db2777', '700': '#be185d', '800': '#9d174d', '900': '#831843' },
        white: { 'DEFAULT': '#ffffff' },
        black: { 'DEFAULT': '#000000' },
    };

    detectLibrary(html: string): boolean {
        // Check for common Tailwind patterns
        const patterns = [
            /class="[^"]*\b(flex|grid|bg-|text-|p-|m-|w-|h-)/,
            /class='[^']*\b(flex|grid|bg-|text-|p-|m-|w-|h-)/,
            /<script[^>]*tailwindcss/i,
            /<link[^>]*tailwindcss/i,
        ];

        return patterns.some(pattern => pattern.test(html));
    }

    mapClasses(classes: string[]): Partial<ComputedStyles> {
        const styles: Partial<ComputedStyles> = {};

        for (const cls of classes) {
            // Display
            if (cls === 'flex') styles.display = 'flex';
            if (cls === 'grid') styles.display = 'grid';
            if (cls === 'block') styles.display = 'block';
            if (cls === 'inline') styles.display = 'inline';
            if (cls === 'inline-block') styles.display = 'inline-block';
            if (cls === 'hidden') styles.display = 'none';

            // Flex direction
            if (cls === 'flex-row') styles.flexDirection = 'row';
            if (cls === 'flex-col') styles.flexDirection = 'column';

            // Justify content
            if (cls === 'justify-start') styles.justifyContent = 'flex-start';
            if (cls === 'justify-center') styles.justifyContent = 'center';
            if (cls === 'justify-end') styles.justifyContent = 'flex-end';
            if (cls === 'justify-between') styles.justifyContent = 'space-between';

            // Align items
            if (cls === 'items-start') styles.alignItems = 'flex-start';
            if (cls === 'items-center') styles.alignItems = 'center';
            if (cls === 'items-end') styles.alignItems = 'flex-end';

            // Gap
            const gapMatch = cls.match(/^gap-(.+)$/);
            if (gapMatch) styles.gap = this.spacing[gapMatch[1]] || 0;

            // Padding
            const pMatch = cls.match(/^p-(.+)$/);
            if (pMatch) styles.padding = this.spacing[pMatch[1]] || 0;

            const ptMatch = cls.match(/^pt-(.+)$/);
            if (ptMatch) styles.paddingTop = this.spacing[ptMatch[1]] || 0;

            const prMatch = cls.match(/^pr-(.+)$/);
            if (prMatch) styles.paddingRight = this.spacing[prMatch[1]] || 0;

            const pbMatch = cls.match(/^pb-(.+)$/);
            if (pbMatch) styles.paddingBottom = this.spacing[pbMatch[1]] || 0;

            const plMatch = cls.match(/^pl-(.+)$/);
            if (plMatch) styles.paddingLeft = this.spacing[plMatch[1]] || 0;

            // Margin
            const mMatch = cls.match(/^m-(.+)$/);
            if (mMatch) styles.margin = this.spacing[mMatch[1]] || 0;

            // Width
            const wMatch = cls.match(/^w-(.+)$/);
            if (wMatch) {
                if (wMatch[1] === 'full') styles.width = 'auto';
                else if (wMatch[1] === 'screen') styles.width = 1440;
                else styles.width = this.spacing[wMatch[1]] || 0;
            }

            // Height
            const hMatch = cls.match(/^h-(.+)$/);
            if (hMatch) {
                if (hMatch[1] === 'full') styles.height = 'auto';
                else if (hMatch[1] === 'screen') styles.height = 900;
                else styles.height = this.spacing[hMatch[1]] || 0;
            }

            // Background color
            const bgMatch = cls.match(/^bg-([a-z]+)-?(\d+)?$/);
            if (bgMatch) {
                const [, colorName, shade] = bgMatch;
                const color = this.getColor(colorName, shade || '500');
                if (color) styles.backgroundColor = color;
            }

            // Text color
            const textColorMatch = cls.match(/^text-([a-z]+)-?(\d+)?$/);
            if (textColorMatch) {
                const [, colorName, shade] = textColorMatch;
                const color = this.getColor(colorName, shade || '500');
                if (color) styles.color = color;
            }

            // Font size
            const fontSizes: Record<string, number> = {
                'xs': 12, 'sm': 14, 'base': 16, 'lg': 18, 'xl': 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48, '6xl': 60, '7xl': 72, '8xl': 96, '9xl': 128,
            };
            const textSizeMatch = cls.match(/^text-(.+)$/);
            if (textSizeMatch && fontSizes[textSizeMatch[1]]) {
                styles.fontSize = fontSizes[textSizeMatch[1]];
            }

            // Font weight
            const fontWeights: Record<string, number> = {
                'thin': 100, 'extralight': 200, 'light': 300, 'normal': 400, 'medium': 500, 'semibold': 600, 'bold': 700, 'extrabold': 800, 'black': 900,
            };
            const fontWeightMatch = cls.match(/^font-(.+)$/);
            if (fontWeightMatch && fontWeights[fontWeightMatch[1]]) {
                styles.fontWeight = fontWeights[fontWeightMatch[1]];
            }

            // Border radius
            const roundedMatch = cls.match(/^rounded-?(.*)$/);
            if (roundedMatch) {
                const radiusValues: Record<string, number> = {
                    '': 4, 'sm': 2, 'md': 6, 'lg': 8, 'xl': 12, '2xl': 16, '3xl': 24, 'full': 9999,
                };
                styles.borderRadius = radiusValues[roundedMatch[1]] ?? 4;
            }

            // Border width
            const borderMatch = cls.match(/^border-?(\d*)$/);
            if (borderMatch) {
                styles.borderWidth = borderMatch[1] ? parseInt(borderMatch[1]) : 1;
            }

            // Opacity
            const opacityMatch = cls.match(/^opacity-(\d+)$/);
            if (opacityMatch) {
                styles.opacity = parseInt(opacityMatch[1]) / 100;
            }
        }

        return styles;
    }

    private getColor(colorName: string, shade: string): RGBAColor | undefined {
        const hex = this.colors[colorName]?.[shade] || this.colors[colorName]?.['DEFAULT'];
        if (!hex) return undefined;

        return this.hexToRgba(hex);
    }

    private hexToRgba(hex: string): RGBAColor {
        hex = hex.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16) / 255;
        const g = parseInt(hex.slice(2, 4), 16) / 255;
        const b = parseInt(hex.slice(4, 6), 16) / 255;
        return { r, g, b, a: 1 };
    }

    getColorPalette(): Array<{ name: string; color: RGBAColor }> {
        const palette: Array<{ name: string; color: RGBAColor }> = [];

        for (const [colorName, shades] of Object.entries(this.colors)) {
            for (const [shade, hex] of Object.entries(shades)) {
                const name = shade === 'DEFAULT' ? colorName : `${colorName}-${shade}`;
                palette.push({ name, color: this.hexToRgba(hex) });
            }
        }

        return palette;
    }

    getTypography(): Array<{ name: string; fontSize: number; fontWeight: number; lineHeight: number }> {
        return [
            { name: 'xs', fontSize: 12, fontWeight: 400, lineHeight: 16 },
            { name: 'sm', fontSize: 14, fontWeight: 400, lineHeight: 20 },
            { name: 'base', fontSize: 16, fontWeight: 400, lineHeight: 24 },
            { name: 'lg', fontSize: 18, fontWeight: 400, lineHeight: 28 },
            { name: 'xl', fontSize: 20, fontWeight: 400, lineHeight: 28 },
            { name: '2xl', fontSize: 24, fontWeight: 400, lineHeight: 32 },
            { name: '3xl', fontSize: 30, fontWeight: 400, lineHeight: 36 },
            { name: '4xl', fontSize: 36, fontWeight: 400, lineHeight: 40 },
        ];
    }
}
