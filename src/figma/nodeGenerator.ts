// src/figma/nodeGenerator.ts
// Generate Figma nodes from parsed HTML elements

import { ComputedStyles, ParsedElement, ImportOptions } from '../types';
import { rgbaToFigmaColor } from '../utils/colorUtils';

/**
 * Generate Figma nodes from parsed elements
 */
export async function generateNodes(
    elements: ParsedElement[],
    options: ImportOptions,
    parent: FrameNode | PageNode = figma.currentPage
): Promise<SceneNode[]> {
    const nodes: SceneNode[] = [];

    for (const element of elements) {
        const node = await createElement(element, options);
        if (node) {
            parent.appendChild(node);
            nodes.push(node);
        }
    }

    return nodes;
}

/**
 * Create a Figma node from a parsed element
 */
async function createElement(
    element: ParsedElement,
    options: ImportOptions
): Promise<SceneNode | null> {
    const styles = element.styles;

    // Determine node type based on element
    if (element.tag === 'img' && options.includeImages) {
        return await createImageNode(element, styles);
    }

    if (element.textContent && element.children.length === 0) {
        return createTextNode(element, styles);
    }

    // Create frame for container elements
    return await createFrameNode(element, styles, options);
}

/**
 * Create a frame node
 */
async function createFrameNode(
    element: ParsedElement,
    styles: ComputedStyles,
    options: ImportOptions
): Promise<FrameNode | null> {
    const frame = figma.createFrame();

    // Set name
    frame.name = element.tag + (element.id ? `#${element.id}` : '') + (element.classes.length ? `.${element.classes.join('.')}` : '');

    // Apply dimensions
    if (typeof styles.width === 'number') {
        frame.resize(styles.width, frame.height);
    } else {
        frame.resize(200, frame.height); // Default width
    }

    if (typeof styles.height === 'number') {
        frame.resize(frame.width, styles.height);
    } else {
        frame.resize(frame.width, 100); // Default height
    }

    // Apply constraints
    if (styles.minWidth) frame.minWidth = styles.minWidth;
    if (styles.minHeight) frame.minHeight = styles.minHeight;
    if (styles.maxWidth) frame.maxWidth = styles.maxWidth;
    if (styles.maxHeight) frame.maxHeight = styles.maxHeight;

    // Apply background
    if (styles.backgroundColor) {
        frame.fills = [{
            type: 'SOLID',
            color: rgbaToFigmaColor(styles.backgroundColor),
            opacity: styles.backgroundColor.a,
        }];
    } else {
        frame.fills = []; // Transparent
    }

    // Apply border
    if (styles.borderWidth && styles.borderWidth > 0) {
        frame.strokes = [{
            type: 'SOLID',
            color: styles.borderColor ? rgbaToFigmaColor(styles.borderColor) : { r: 0, g: 0, b: 0 },
            opacity: styles.borderColor?.a ?? 1,
        }];
        frame.strokeWeight = styles.borderWidth;
    }

    // Apply border radius
    if (typeof styles.borderRadius === 'number') {
        if (styles.borderRadius > 9000) {
            // Full circle/pill
            frame.cornerRadius = Math.min(frame.width, frame.height) / 2;
        } else {
            frame.cornerRadius = styles.borderRadius;
        }
    }

    // Apply padding as auto layout
    if (options.generateAutoLayout && styles.display === 'flex') {
        frame.layoutMode = styles.flexDirection === 'column' ? 'VERTICAL' : 'HORIZONTAL';

        // Padding
        const pt = styles.paddingTop ?? (typeof styles.padding === 'number' ? styles.padding : 0);
        const pr = styles.paddingRight ?? (typeof styles.padding === 'number' ? styles.padding : 0);
        const pb = styles.paddingBottom ?? (typeof styles.padding === 'number' ? styles.padding : 0);
        const pl = styles.paddingLeft ?? (typeof styles.padding === 'number' ? styles.padding : 0);

        frame.paddingTop = pt;
        frame.paddingRight = pr;
        frame.paddingBottom = pb;
        frame.paddingLeft = pl;

        // Gap
        if (styles.gap) {
            frame.itemSpacing = styles.gap;
        }

        // Alignment
        if (styles.alignItems === 'center') {
            frame.counterAxisAlignItems = 'CENTER';
        } else if (styles.alignItems === 'flex-end') {
            frame.counterAxisAlignItems = 'MAX';
        } else {
            frame.counterAxisAlignItems = 'MIN';
        }

        // Justify content
        if (styles.justifyContent === 'center') {
            frame.primaryAxisAlignItems = 'CENTER';
        } else if (styles.justifyContent === 'flex-end') {
            frame.primaryAxisAlignItems = 'MAX';
        } else if (styles.justifyContent === 'space-between') {
            frame.primaryAxisAlignItems = 'SPACE_BETWEEN';
        } else {
            frame.primaryAxisAlignItems = 'MIN';
        }
    }

    // Apply effects (shadows)
    if (styles.boxShadow && styles.boxShadow.length > 0) {
        frame.effects = styles.boxShadow.map(shadow => ({
            type: shadow.inset ? 'INNER_SHADOW' : 'DROP_SHADOW',
            color: {
                r: shadow.color.r,
                g: shadow.color.g,
                b: shadow.color.b,
                a: shadow.color.a,
            },
            offset: { x: shadow.x, y: shadow.y },
            radius: shadow.blur,
            spread: shadow.spread,
            visible: true,
            blendMode: 'NORMAL',
        } as Effect));
    }

    // Apply opacity
    if (styles.opacity !== undefined) {
        frame.opacity = styles.opacity;
    }

    // Create children
    let yOffset = styles.paddingTop ?? (typeof styles.padding === 'number' ? styles.padding : 0);

    for (const child of element.children) {
        const childNode = await createElement(child, options);
        if (childNode) {
            frame.appendChild(childNode);

            // Position child if not using auto layout
            if (frame.layoutMode === 'NONE') {
                childNode.x = styles.paddingLeft ?? (typeof styles.padding === 'number' ? styles.padding : 0);
                childNode.y = yOffset;
                yOffset += childNode.height + (styles.gap ?? 0);
            }
        }
    }

    // Resize frame to fit content if height is auto
    if (styles.height === 'auto' && frame.layoutMode === 'NONE') {
        const maxY = Math.max(...frame.children.map(c => c.y + c.height), 0);
        const pb = styles.paddingBottom ?? (typeof styles.padding === 'number' ? styles.padding : 0);
        frame.resize(frame.width, maxY + pb);
    }

    return frame;
}

/**
 * Create a text node
 */
function createTextNode(
    element: ParsedElement,
    styles: ComputedStyles
): TextNode {
    const text = figma.createText();

    // Set name
    text.name = element.tag + (element.id ? `#${element.id}` : '');

    // Set text content
    text.characters = element.textContent || '';

    // Load font before setting properties
    const fontFamily = styles.fontFamily || 'Inter';
    const fontWeight = styles.fontWeight || 400;

    // Map weight to font style
    const fontStyle = getFontStyle(fontWeight);

    // Load font (async, but we'll use default if it fails)
    figma.loadFontAsync({ family: fontFamily, style: fontStyle }).catch(() => {
        // Fallback to Inter Regular
        return figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    }).then(() => {
        text.fontName = { family: fontFamily, style: fontStyle };
    });

    // Set font size
    if (styles.fontSize) {
        text.fontSize = styles.fontSize;
    }

    // Set line height
    if (typeof styles.lineHeight === 'number') {
        text.lineHeight = { value: styles.lineHeight, unit: 'PIXELS' };
    }

    // Set letter spacing
    if (styles.letterSpacing) {
        text.letterSpacing = { value: styles.letterSpacing, unit: 'PIXELS' };
    }

    // Set text alignment
    if (styles.textAlign) {
        text.textAlignHorizontal = styles.textAlign.toUpperCase() as 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFIED';
    }

    // Set text color
    if (styles.color) {
        text.fills = [{
            type: 'SOLID',
            color: rgbaToFigmaColor(styles.color),
            opacity: styles.color.a,
        }];
    }

    // Set opacity
    if (styles.opacity !== undefined) {
        text.opacity = styles.opacity;
    }

    return text;
}

/**
 * Create an image node
 */
async function createImageNode(
    element: ParsedElement,
    styles: ComputedStyles
): Promise<RectangleNode | null> {
    const src = element.attributes['src'];
    if (!src) return null;

    try {
        // Fetch image
        const response = await fetch(src);
        const arrayBuffer = await response.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);

        // Create image in Figma
        const image = figma.createImage(uint8Array);

        // Create rectangle to hold the image
        const rect = figma.createRectangle();
        rect.name = element.attributes['alt'] || 'Image';

        // Set dimensions
        const width = typeof styles.width === 'number' ? styles.width : 200;
        const height = typeof styles.height === 'number' ? styles.height : 200;
        rect.resize(width, height);

        // Apply image fill
        rect.fills = [{
            type: 'IMAGE',
            imageHash: image.hash,
            scaleMode: 'FILL',
        }];

        // Apply border radius
        if (typeof styles.borderRadius === 'number') {
            rect.cornerRadius = styles.borderRadius;
        }

        return rect;
    } catch (error) {
        console.error('Failed to load image:', error);
        return null;
    }
}

/**
 * Map font weight to Figma font style
 */
function getFontStyle(weight: number | string): string {
    const w = typeof weight === 'string' ? parseInt(weight) : weight;

    if (w <= 100) return 'Thin';
    if (w <= 200) return 'Extra Light';
    if (w <= 300) return 'Light';
    if (w <= 400) return 'Regular';
    if (w <= 500) return 'Medium';
    if (w <= 600) return 'Semi Bold';
    if (w <= 700) return 'Bold';
    if (w <= 800) return 'Extra Bold';
    return 'Black';
}
