// src/utils/colorUtils.ts
// Color parsing and conversion utilities

import { RGBAColor } from '../types';

// Named CSS colors mapping
const namedColors: Record<string, string> = {
    black: '#000000',
    white: '#ffffff',
    red: '#ff0000',
    green: '#008000',
    blue: '#0000ff',
    yellow: '#ffff00',
    cyan: '#00ffff',
    magenta: '#ff00ff',
    gray: '#808080',
    grey: '#808080',
    silver: '#c0c0c0',
    maroon: '#800000',
    olive: '#808000',
    lime: '#00ff00',
    aqua: '#00ffff',
    teal: '#008080',
    navy: '#000080',
    fuchsia: '#ff00ff',
    purple: '#800080',
    orange: '#ffa500',
    pink: '#ffc0cb',
    transparent: 'rgba(0,0,0,0)',
};

/**
 * Parse any CSS color value to RGBA
 */
export function parseColor(color: string): RGBAColor | null {
    if (!color || color === 'transparent') {
        return { r: 0, g: 0, b: 0, a: 0 };
    }

    color = color.trim().toLowerCase();

    // Check named colors
    if (namedColors[color]) {
        color = namedColors[color];
    }

    // Hex color (#RGB, #RRGGBB, #RRGGBBAA)
    if (color.startsWith('#')) {
        return parseHexColor(color);
    }

    // RGB/RGBA
    if (color.startsWith('rgb')) {
        return parseRgbColor(color);
    }

    // HSL/HSLA
    if (color.startsWith('hsl')) {
        return parseHslColor(color);
    }

    return null;
}

/**
 * Parse hex color to RGBA
 */
function parseHexColor(hex: string): RGBAColor | null {
    hex = hex.replace('#', '');

    let r: number, g: number, b: number, a = 1;

    if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16) / 255;
        g = parseInt(hex[1] + hex[1], 16) / 255;
        b = parseInt(hex[2] + hex[2], 16) / 255;
    } else if (hex.length === 4) {
        r = parseInt(hex[0] + hex[0], 16) / 255;
        g = parseInt(hex[1] + hex[1], 16) / 255;
        b = parseInt(hex[2] + hex[2], 16) / 255;
        a = parseInt(hex[3] + hex[3], 16) / 255;
    } else if (hex.length === 6) {
        r = parseInt(hex.slice(0, 2), 16) / 255;
        g = parseInt(hex.slice(2, 4), 16) / 255;
        b = parseInt(hex.slice(4, 6), 16) / 255;
    } else if (hex.length === 8) {
        r = parseInt(hex.slice(0, 2), 16) / 255;
        g = parseInt(hex.slice(2, 4), 16) / 255;
        b = parseInt(hex.slice(4, 6), 16) / 255;
        a = parseInt(hex.slice(6, 8), 16) / 255;
    } else {
        return null;
    }

    return { r, g, b, a };
}

/**
 * Parse rgb/rgba color
 */
function parseRgbColor(color: string): RGBAColor | null {
    const match = color.match(/rgba?\s*\(\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/);

    if (!match) return null;

    const parseValue = (val: string, max: number) => {
        if (val.endsWith('%')) {
            return (parseFloat(val) / 100) * max;
        }
        return parseFloat(val);
    };

    const r = parseValue(match[1], 255) / 255;
    const g = parseValue(match[2], 255) / 255;
    const b = parseValue(match[3], 255) / 255;
    const a = match[4] ? parseValue(match[4], 1) : 1;

    return { r: clamp(r), g: clamp(g), b: clamp(b), a: clamp(a) };
}

/**
 * Parse hsl/hsla color
 */
function parseHslColor(color: string): RGBAColor | null {
    const match = color.match(/hsla?\s*\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)/);

    if (!match) return null;

    const h = parseFloat(match[1]) / 360;
    const s = parseFloat(match[2]) / 100;
    const l = parseFloat(match[3]) / 100;
    const a = match[4] ? (match[4].endsWith('%') ? parseFloat(match[4]) / 100 : parseFloat(match[4])) : 1;

    const { r, g, b } = hslToRgb(h, s, l);

    return { r, g, b, a: clamp(a) };
}

/**
 * Convert HSL to RGB
 */
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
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

    return { r, g, b };
}

/**
 * Convert RGBA to Figma color format
 */
export function rgbaToFigmaColor(rgba: RGBAColor): RGB {
    return {
        r: rgba.r,
        g: rgba.g,
        b: rgba.b,
    };
}

/**
 * Clamp value between 0 and 1
 */
function clamp(value: number): number {
    return Math.max(0, Math.min(1, value));
}

/**
 * Get contrast color (black or white) based on background
 */
export function getContrastColor(bg: RGBAColor): RGBAColor {
    const luminance = 0.299 * bg.r + 0.587 * bg.g + 0.114 * bg.b;
    return luminance > 0.5
        ? { r: 0, g: 0, b: 0, a: 1 }
        : { r: 1, g: 1, b: 1, a: 1 };
}
