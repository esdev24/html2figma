// src/utils/cssUtils.ts
// CSS parsing and unit conversion utilities

/**
 * Parse CSS value with unit and convert to pixels
 */
export function parseUnit(value: string, baseFontSize = 16): number | null {
    if (!value || value === 'auto' || value === 'none') {
        return null;
    }

    value = value.trim().toLowerCase();

    // Pure number
    if (/^-?[\d.]+$/.test(value)) {
        return parseFloat(value);
    }

    // Pixels
    if (value.endsWith('px')) {
        return parseFloat(value);
    }

    // Rem
    if (value.endsWith('rem')) {
        return parseFloat(value) * baseFontSize;
    }

    // Em
    if (value.endsWith('em')) {
        return parseFloat(value) * baseFontSize;
    }

    // Percentage (relative values need context)
    if (value.endsWith('%')) {
        return null; // Handle in context
    }

    // Viewport units (approximation)
    if (value.endsWith('vw')) {
        return (parseFloat(value) / 100) * 1440; // Assume desktop width
    }

    if (value.endsWith('vh')) {
        return (parseFloat(value) / 100) * 900; // Assume desktop height
    }

    // Points
    if (value.endsWith('pt')) {
        return parseFloat(value) * 1.333333;
    }

    return parseFloat(value) || null;
}

/**
 * Parse shorthand CSS properties (padding, margin, border-radius)
 */
export function parseShorthand(value: string): { top: number; right: number; bottom: number; left: number } | null {
    if (!value) return null;

    const parts = value.split(/\s+/).map(v => parseUnit(v) ?? 0);

    switch (parts.length) {
        case 1:
            return { top: parts[0], right: parts[0], bottom: parts[0], left: parts[0] };
        case 2:
            return { top: parts[0], right: parts[1], bottom: parts[0], left: parts[1] };
        case 3:
            return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[1] };
        case 4:
            return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[3] };
        default:
            return null;
    }
}

/**
 * Parse font weight value
 */
export function parseFontWeight(value: string): number {
    const weights: Record<string, number> = {
        thin: 100,
        hairline: 100,
        extralight: 200,
        ultralight: 200,
        light: 300,
        normal: 400,
        regular: 400,
        medium: 500,
        semibold: 600,
        demibold: 600,
        bold: 700,
        extrabold: 800,
        ultrabold: 800,
        black: 900,
        heavy: 900,
    };

    value = value.toLowerCase().trim();

    if (weights[value]) {
        return weights[value];
    }

    const numVal = parseInt(value);
    if (!isNaN(numVal)) {
        return numVal;
    }

    return 400; // Default to normal
}

/**
 * Parse box-shadow CSS value
 */
export function parseBoxShadow(value: string): Array<{
    x: number;
    y: number;
    blur: number;
    spread: number;
    color: string;
    inset: boolean;
}> {
    if (!value || value === 'none') return [];

    const shadows: Array<{
        x: number;
        y: number;
        blur: number;
        spread: number;
        color: string;
        inset: boolean;
    }> = [];

    // Split multiple shadows
    const shadowParts = value.split(/,(?![^(]*\))/);

    for (const shadow of shadowParts) {
        const trimmed = shadow.trim();
        const inset = trimmed.includes('inset');
        const withoutInset = trimmed.replace(/inset/gi, '').trim();

        // Extract color (can be at start or end)
        let color = 'rgba(0,0,0,0.25)';
        let numericPart = withoutInset;

        // Try to find color value
        const colorMatch = withoutInset.match(/(#[a-f0-9]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|\b[a-z]+\b)/gi);
        if (colorMatch) {
            for (const match of colorMatch) {
                if (!/^\d/.test(match)) {
                    color = match;
                    numericPart = numericPart.replace(match, '').trim();
                    break;
                }
            }
        }

        // Parse numeric values
        const numbers = numericPart.split(/\s+/).filter(v => v).map(v => parseUnit(v) ?? 0);

        shadows.push({
            x: numbers[0] ?? 0,
            y: numbers[1] ?? 0,
            blur: numbers[2] ?? 0,
            spread: numbers[3] ?? 0,
            color,
            inset,
        });
    }

    return shadows;
}

/**
 * Parse border shorthand (e.g., "1px solid #000")
 */
export function parseBorder(value: string): { width: number; style: string; color: string } | null {
    if (!value || value === 'none') return null;

    const parts = value.split(/\s+/);
    let width = 1;
    let style = 'solid';
    let color = '#000000';

    for (const part of parts) {
        if (/^\d/.test(part)) {
            width = parseUnit(part) ?? 1;
        } else if (['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset'].includes(part)) {
            style = part;
        } else {
            color = part;
        }
    }

    return { width, style, color };
}

/**
 * Parse line-height value
 */
export function parseLineHeight(value: string, fontSize: number): number {
    if (!value || value === 'normal') {
        return fontSize * 1.2;
    }

    // Unitless multiplier
    if (/^[\d.]+$/.test(value)) {
        return parseFloat(value) * fontSize;
    }

    // With unit
    return parseUnit(value) ?? fontSize * 1.2;
}

/**
 * Parse letter-spacing value
 */
export function parseLetterSpacing(value: string): number {
    if (!value || value === 'normal') {
        return 0;
    }

    return parseUnit(value) ?? 0;
}
