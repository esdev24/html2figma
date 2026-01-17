// src/libraries/bootstrap.ts
// Bootstrap 5 class mapper

import { ComputedStyles, LibraryType, RGBAColor } from '../types';
import { LibraryMapper } from './index';

export class BootstrapMapper implements LibraryMapper {
    name = 'Bootstrap 5';
    type: LibraryType = 'bootstrap';

    // Bootstrap spacing scale (0-5)
    private spacing: Record<string, number> = {
        '0': 0,
        '1': 4,
        '2': 8,
        '3': 16,
        '4': 24,
        '5': 48,
    };

    // Bootstrap color palette
    private colors: Record<string, string> = {
        'primary': '#0d6efd',
        'secondary': '#6c757d',
        'success': '#198754',
        'danger': '#dc3545',
        'warning': '#ffc107',
        'info': '#0dcaf0',
        'light': '#f8f9fa',
        'dark': '#212529',
        'white': '#ffffff',
        'black': '#000000',
    };

    detectLibrary(html: string): boolean {
        const patterns = [
            /class="[^"]*\b(container|row|col-|btn-|bg-|text-|d-flex|justify-content-)/,
            /class='[^']*\b(container|row|col-|btn-|bg-|text-|d-flex|justify-content-)/,
            /<script[^>]*bootstrap/i,
            /<link[^>]*bootstrap/i,
        ];

        return patterns.some(pattern => pattern.test(html));
    }

    mapClasses(classes: string[]): Partial<ComputedStyles> {
        const styles: Partial<ComputedStyles> = {};

        for (const cls of classes) {
            // Display utilities
            if (cls === 'd-flex') styles.display = 'flex';
            if (cls === 'd-grid') styles.display = 'grid';
            if (cls === 'd-block') styles.display = 'block';
            if (cls === 'd-inline') styles.display = 'inline';
            if (cls === 'd-inline-block') styles.display = 'inline-block';
            if (cls === 'd-none') styles.display = 'none';

            // Flex direction
            if (cls === 'flex-row') styles.flexDirection = 'row';
            if (cls === 'flex-column') styles.flexDirection = 'column';

            // Justify content
            if (cls === 'justify-content-start') styles.justifyContent = 'flex-start';
            if (cls === 'justify-content-center') styles.justifyContent = 'center';
            if (cls === 'justify-content-end') styles.justifyContent = 'flex-end';
            if (cls === 'justify-content-between') styles.justifyContent = 'space-between';
            if (cls === 'justify-content-around') styles.justifyContent = 'space-around';

            // Align items
            if (cls === 'align-items-start') styles.alignItems = 'flex-start';
            if (cls === 'align-items-center') styles.alignItems = 'center';
            if (cls === 'align-items-end') styles.alignItems = 'flex-end';

            // Gap
            const gapMatch = cls.match(/^gap-([0-5])$/);
            if (gapMatch) styles.gap = this.spacing[gapMatch[1]] || 0;

            // Padding
            const pMatch = cls.match(/^p-([0-5])$/);
            if (pMatch) styles.padding = this.spacing[pMatch[1]] || 0;

            const ptMatch = cls.match(/^pt-([0-5])$/);
            if (ptMatch) styles.paddingTop = this.spacing[ptMatch[1]] || 0;

            const peMatch = cls.match(/^pe-([0-5])$/);
            if (peMatch) styles.paddingRight = this.spacing[peMatch[1]] || 0;

            const pbMatch = cls.match(/^pb-([0-5])$/);
            if (pbMatch) styles.paddingBottom = this.spacing[pbMatch[1]] || 0;

            const psMatch = cls.match(/^ps-([0-5])$/);
            if (psMatch) styles.paddingLeft = this.spacing[psMatch[1]] || 0;

            // Margin
            const mMatch = cls.match(/^m-([0-5])$/);
            if (mMatch) styles.margin = this.spacing[mMatch[1]] || 0;

            // Width
            if (cls === 'w-25') styles.width = 'auto'; // 25%
            if (cls === 'w-50') styles.width = 'auto'; // 50%
            if (cls === 'w-75') styles.width = 'auto'; // 75%
            if (cls === 'w-100') styles.width = 'auto'; // 100%

            // Background color
            const bgMatch = cls.match(/^bg-(.+)$/);
            if (bgMatch) {
                const color = this.getColor(bgMatch[1]);
                if (color) styles.backgroundColor = color;
            }

            // Text color
            const textColorMatch = cls.match(/^text-(.+)$/);
            if (textColorMatch) {
                const color = this.getColor(textColorMatch[1]);
                if (color) styles.color = color;
            }

            // Font size
            const fontSizes: Record<string, number> = {
                '1': 40,
                '2': 32,
                '3': 28,
                '4': 24,
                '5': 20,
                '6': 16,
            };
            const fsSizeMatch = cls.match(/^fs-([1-6])$/);
            if (fsSizeMatch && fontSizes[fsSizeMatch[1]]) {
                styles.fontSize = fontSizes[fsSizeMatch[1]];
            }

            // Font weight
            if (cls === 'fw-light') styles.fontWeight = 300;
            if (cls === 'fw-normal') styles.fontWeight = 400;
            if (cls === 'fw-medium') styles.fontWeight = 500;
            if (cls === 'fw-semibold') styles.fontWeight = 600;
            if (cls === 'fw-bold') styles.fontWeight = 700;
            if (cls === 'fw-bolder') styles.fontWeight = 800;

            // Text alignment
            if (cls === 'text-start') styles.textAlign = 'left';
            if (cls === 'text-center') styles.textAlign = 'center';
            if (cls === 'text-end') styles.textAlign = 'right';

            // Border radius
            if (cls === 'rounded') styles.borderRadius = 4;
            if (cls === 'rounded-0') styles.borderRadius = 0;
            if (cls === 'rounded-1') styles.borderRadius = 2;
            if (cls === 'rounded-2') styles.borderRadius = 4;
            if (cls === 'rounded-3') styles.borderRadius = 8;
            if (cls === 'rounded-circle') styles.borderRadius = 9999;
            if (cls === 'rounded-pill') styles.borderRadius = 9999;

            // Border
            if (cls === 'border') styles.borderWidth = 1;
            const borderMatch = cls.match(/^border-([0-5])$/);
            if (borderMatch) {
                styles.borderWidth = parseInt(borderMatch[1]);
            }

            // Opacity
            const opacityMatch = cls.match(/^opacity-(\d+)$/);
            if (opacityMatch) {
                styles.opacity = parseInt(opacityMatch[1]) / 100;
            }
        }

        return styles;
    }

    private getColor(colorName: string): RGBAColor | undefined {
        const hex = this.colors[colorName];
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
        return Object.entries(this.colors).map(([name, hex]) => ({
            name,
            color: this.hexToRgba(hex),
        }));
    }

    getTypography(): Array<{ name: string; fontSize: number; fontWeight: number; lineHeight: number }> {
        return [
            { name: 'h1', fontSize: 40, fontWeight: 500, lineHeight: 48 },
            { name: 'h2', fontSize: 32, fontWeight: 500, lineHeight: 40 },
            { name: 'h3', fontSize: 28, fontWeight: 500, lineHeight: 36 },
            { name: 'h4', fontSize: 24, fontWeight: 500, lineHeight: 32 },
            { name: 'h5', fontSize: 20, fontWeight: 500, lineHeight: 28 },
            { name: 'h6', fontSize: 16, fontWeight: 500, lineHeight: 24 },
            { name: 'body', fontSize: 16, fontWeight: 400, lineHeight: 24 },
        ];
    }
}
