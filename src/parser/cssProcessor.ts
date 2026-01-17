// src/parser/cssProcessor.ts
// CSS processing and style computation

import { ComputedStyles, LibraryType, ParsedElement } from '../types';
import { getMapper } from '../libraries';
import { parseColor } from '../utils/colorUtils';
import { parseUnit, parseShorthand, parseFontWeight, parseBoxShadow, parseBorder, parseLineHeight, parseLetterSpacing } from '../utils/cssUtils';

/**
 * Process styles for a parsed element
 */
export function processStyles(
    element: ParsedElement,
    library: LibraryType
): ComputedStyles {
    const styles: ComputedStyles = {};

    // 1. Map library classes
    const mapper = getMapper(library);
    const mappedStyles = mapper.mapClasses(element.classes, element.tag);
    Object.assign(styles, mappedStyles);

    // 2. Process inline styles (override class styles)
    if (element.attributes['style']) {
        const inlineStyles = parseInlineStyles(element.attributes['style']);
        Object.assign(styles, inlineStyles);
    }

    // 3. Apply default styles based on element tag
    const defaultStyles = getDefaultStyles(element.tag);
    for (const [key, value] of Object.entries(defaultStyles)) {
        if (styles[key as keyof ComputedStyles] === undefined) {
            (styles as Record<string, unknown>)[key] = value;
        }
    }

    return styles;
}

/**
 * Parse inline style attribute
 */
function parseInlineStyles(styleString: string): Partial<ComputedStyles> {
    const styles: Partial<ComputedStyles> = {};

    const declarations = styleString.split(';').filter(d => d.trim());

    for (const declaration of declarations) {
        const [property, value] = declaration.split(':').map(s => s.trim());
        if (!property || !value) continue;

        const prop = property.toLowerCase();

        // Layout
        if (prop === 'display') styles.display = value;
        if (prop === 'position') styles.position = value;
        if (prop === 'width') styles.width = parseUnit(value) ?? 'auto';
        if (prop === 'height') styles.height = parseUnit(value) ?? 'auto';
        if (prop === 'min-width') styles.minWidth = parseUnit(value) ?? undefined;
        if (prop === 'min-height') styles.minHeight = parseUnit(value) ?? undefined;
        if (prop === 'max-width') styles.maxWidth = parseUnit(value) ?? undefined;
        if (prop === 'max-height') styles.maxHeight = parseUnit(value) ?? undefined;

        // Padding
        if (prop === 'padding') {
            const parsed = parseShorthand(value);
            if (parsed) {
                styles.paddingTop = parsed.top;
                styles.paddingRight = parsed.right;
                styles.paddingBottom = parsed.bottom;
                styles.paddingLeft = parsed.left;
            }
        }
        if (prop === 'padding-top') styles.paddingTop = parseUnit(value) ?? undefined;
        if (prop === 'padding-right') styles.paddingRight = parseUnit(value) ?? undefined;
        if (prop === 'padding-bottom') styles.paddingBottom = parseUnit(value) ?? undefined;
        if (prop === 'padding-left') styles.paddingLeft = parseUnit(value) ?? undefined;

        // Margin
        if (prop === 'margin') {
            const parsed = parseShorthand(value);
            if (parsed) {
                styles.marginTop = parsed.top;
                styles.marginRight = parsed.right;
                styles.marginBottom = parsed.bottom;
                styles.marginLeft = parsed.left;
            }
        }
        if (prop === 'margin-top') styles.marginTop = parseUnit(value) ?? undefined;
        if (prop === 'margin-right') styles.marginRight = parseUnit(value) ?? undefined;
        if (prop === 'margin-bottom') styles.marginBottom = parseUnit(value) ?? undefined;
        if (prop === 'margin-left') styles.marginLeft = parseUnit(value) ?? undefined;

        // Gap
        if (prop === 'gap') styles.gap = parseUnit(value) ?? undefined;

        // Flexbox
        if (prop === 'flex-direction') styles.flexDirection = value as 'row' | 'column';
        if (prop === 'justify-content') styles.justifyContent = value;
        if (prop === 'align-items') styles.alignItems = value;
        if (prop === 'flex-wrap') styles.flexWrap = value;
        if (prop === 'flex-grow') styles.flexGrow = parseFloat(value);
        if (prop === 'flex-shrink') styles.flexShrink = parseFloat(value);

        // Background
        if (prop === 'background-color' || prop === 'background') {
            const color = parseColor(value);
            if (color) styles.backgroundColor = color;
        }

        // Border
        if (prop === 'border') {
            const border = parseBorder(value);
            if (border) {
                styles.borderWidth = border.width;
                const borderColor = parseColor(border.color);
                if (borderColor) styles.borderColor = borderColor;
            }
        }
        if (prop === 'border-width') styles.borderWidth = parseUnit(value) ?? undefined;
        if (prop === 'border-color') {
            const color = parseColor(value);
            if (color) styles.borderColor = color;
        }
        if (prop === 'border-radius') {
            const parsed = parseUnit(value);
            if (parsed !== null) styles.borderRadius = parsed;
        }

        // Typography
        if (prop === 'font-family') styles.fontFamily = value.replace(/['"]/g, '').split(',')[0].trim();
        if (prop === 'font-size') styles.fontSize = parseUnit(value) ?? undefined;
        if (prop === 'font-weight') styles.fontWeight = parseFontWeight(value);
        if (prop === 'line-height') {
            const fontSize = styles.fontSize ?? 16;
            styles.lineHeight = parseLineHeight(value, fontSize);
        }
        if (prop === 'letter-spacing') styles.letterSpacing = parseLetterSpacing(value);
        if (prop === 'text-align') styles.textAlign = value as 'left' | 'center' | 'right' | 'justify';
        if (prop === 'color') {
            const color = parseColor(value);
            if (color) styles.color = color;
        }
        if (prop === 'text-decoration') styles.textDecoration = value;
        if (prop === 'text-transform') styles.textTransform = value;

        // Effects
        if (prop === 'opacity') styles.opacity = parseFloat(value);
        if (prop === 'box-shadow') {
            const shadows = parseBoxShadow(value);
            if (shadows.length > 0) {
                styles.boxShadow = shadows.map(s => ({
                    x: s.x,
                    y: s.y,
                    blur: s.blur,
                    spread: s.spread,
                    color: parseColor(s.color) ?? { r: 0, g: 0, b: 0, a: 0.25 },
                    inset: s.inset,
                }));
            }
        }
    }

    return styles;
}

/**
 * Get default styles for HTML elements
 */
function getDefaultStyles(tag: string): Partial<ComputedStyles> {
    const defaults: Record<string, Partial<ComputedStyles>> = {
        div: { display: 'block' },
        span: { display: 'inline' },
        p: { display: 'block', marginTop: 16, marginBottom: 16 },
        h1: { display: 'block', fontSize: 32, fontWeight: 700, marginTop: 20, marginBottom: 20 },
        h2: { display: 'block', fontSize: 24, fontWeight: 700, marginTop: 18, marginBottom: 18 },
        h3: { display: 'block', fontSize: 20, fontWeight: 700, marginTop: 16, marginBottom: 16 },
        h4: { display: 'block', fontSize: 18, fontWeight: 700, marginTop: 14, marginBottom: 14 },
        h5: { display: 'block', fontSize: 16, fontWeight: 700, marginTop: 12, marginBottom: 12 },
        h6: { display: 'block', fontSize: 14, fontWeight: 700, marginTop: 10, marginBottom: 10 },
        button: { display: 'inline-block', padding: 8, borderRadius: 4 },
        a: { display: 'inline', color: { r: 0, g: 0, b: 1, a: 1 }, textDecoration: 'underline' },
        img: { display: 'inline-block' },
        ul: { display: 'block', marginTop: 16, marginBottom: 16, paddingLeft: 40 },
        ol: { display: 'block', marginTop: 16, marginBottom: 16, paddingLeft: 40 },
        li: { display: 'list-item' },
    };

    return defaults[tag] || { display: 'block' };
}
