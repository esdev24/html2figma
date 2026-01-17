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
        return await createTextNode(element, styles);
    }

    if (element.svgContent) {
        return await createSvgNode(element, styles);
    }

    if (element.tag === 'input' || element.tag === 'textarea' || element.tag === 'select') {
        return await createInputNode(element, styles);
    }

    // Create frame for container elements
    return await createFrameNode(element, styles, options);
}

/**
 * Create an SVG node
 */
async function createSvgNode(
    element: ParsedElement,
    styles: ComputedStyles
): Promise<FrameNode | null> {
    if (!element.svgContent) return null;

    try {
        const node = figma.createNodeFromSvg(element.svgContent);
        node.name = "SVG Icon";

        // Apply dimensions if explicit
        if (typeof styles.width === 'number' && typeof styles.height === 'number') {
            // Avoid resizing to 0
            if (styles.width > 0 && styles.height > 0) {
                node.resize(styles.width, styles.height);
            }
        }

        // Apply opacity
        if (styles.opacity !== undefined) {
            node.opacity = styles.opacity;
        }

        return node;
    } catch (error) {
        console.error('Failed to create SVG node:', error);
        return null;
    }
}

/**
 * Create an input node (Frame + Text)
 */
async function createInputNode(
    element: ParsedElement,
    styles: ComputedStyles
): Promise<FrameNode | null> {
    const frame = figma.createFrame();
    frame.name = element.tag;

    // Apply dimensions
    if (typeof styles.width === 'number') frame.resize(styles.width, frame.height);
    if (typeof styles.height === 'number') frame.resize(frame.width, styles.height);

    // Apply basic styles (background, border, radius)
    if (styles.backgroundColor) {
        frame.fills = [{
            type: 'SOLID',
            color: rgbaToFigmaColor(styles.backgroundColor),
            opacity: styles.backgroundColor.a,
        }];
    }

    if (styles.borderWidth && styles.borderWidth > 0) {
        frame.strokes = [{
            type: 'SOLID',
            color: styles.borderColor ? rgbaToFigmaColor(styles.borderColor) : { r: 0, g: 0, b: 0 },
            opacity: styles.borderColor?.a ?? 1,
        }];
        frame.strokeWeight = styles.borderWidth;
    }

    if (typeof styles.borderRadius === 'number') {
        frame.cornerRadius = styles.borderRadius;
    }

    // Layout for text
    frame.layoutMode = 'HORIZONTAL';
    frame.primaryAxisAlignItems = 'MIN';
    frame.counterAxisAlignItems = 'CENTER';

    // Padding
    const pt = styles.paddingTop ?? (typeof styles.padding === 'number' ? styles.padding : 0);
    const pr = styles.paddingRight ?? (typeof styles.padding === 'number' ? styles.padding : 0);
    const pb = styles.paddingBottom ?? (typeof styles.padding === 'number' ? styles.padding : 0);
    const pl = styles.paddingLeft ?? (typeof styles.padding === 'number' ? styles.padding : 0);

    frame.paddingTop = pt;
    frame.paddingRight = pr;
    frame.paddingBottom = pb;
    frame.paddingLeft = pl;

    // Text content (placeholder or value)
    const value = element.attributes['value'] || element.attributes['placeholder'] || '';
    if (value) {
        const text = figma.createText();

        // Font
        const fontFamily = styles.fontFamily || 'Inter';
        const fontWeight = styles.fontWeight || 400;
        const fontStyle = getFontStyle(fontWeight);

        try {
            await figma.loadFontAsync({ family: fontFamily, style: fontStyle });
            text.fontName = { family: fontFamily, style: fontStyle };
        } catch (e) {
            await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
            text.fontName = { family: 'Inter', style: 'Regular' };
        }

        text.characters = value;
        if (styles.fontSize) text.fontSize = styles.fontSize;

        // Color (use gray for placeholder if no value)
        if (element.attributes['value']) {
            if (styles.color) {
                text.fills = [{ type: 'SOLID', color: rgbaToFigmaColor(styles.color), opacity: styles.color.a }];
            }
        } else {
            // Placeholder color (usually lighter)
            text.fills = [{ type: 'SOLID', color: { r: 0.6, g: 0.6, b: 0.6 }, opacity: 1 }];
        }

        frame.appendChild(text);
    }

    return frame;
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
    frame.name = getNodeName(element);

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
    if (styles.backgroundGradient) {
        const gradient = styles.backgroundGradient;
        const stops = gradient.stops.map(stop => ({
            color: { ...rgbaToFigmaColor(stop.color), a: stop.color.a },
            position: stop.position
        }));

        // Simple vertical gradient transform for now
        // [[0, 1, 0], [-1, 0, 1]] is roughly top-to-bottom
        frame.fills = [{
            type: 'GRADIENT_LINEAR',
            gradientStops: stops,
            gradientTransform: [[0, 1, 0], [-1, 0, 1]]
        }];
    } else if (styles.backgroundColor) {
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

    // Apply filters (blur)
    if (styles.filter && styles.filter.includes('blur')) {
        const match = styles.filter.match(/blur\(([\d.]+)px\)/);
        if (match) {
            const radius = parseFloat(match[1]);
            const blurEffect = {
                type: 'LAYER_BLUR',
                radius: radius,
                visible: true
            } as any;
            frame.effects = [...(frame.effects || []), blurEffect];
        }
    }

    // Apply backdrop filter (background blur)
    if (styles.backdropFilter && styles.backdropFilter.includes('blur')) {
        const match = styles.backdropFilter.match(/blur\(([\d.]+)px\)/);
        if (match) {
            const radius = parseFloat(match[1]);
            const blurEffect = {
                type: 'BACKGROUND_BLUR',
                radius: radius,
                visible: true
            } as any;
            frame.effects = [...(frame.effects || []), blurEffect];
        }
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
async function createTextNode(
    element: ParsedElement,
    styles: ComputedStyles
): Promise<TextNode> {
    // Determine font to use
    const fontFamily = styles.fontFamily || 'Inter';
    const fontWeight = styles.fontWeight || 400;
    const fontStyle = getFontStyle(fontWeight);

    let fontToLoad = { family: fontFamily, style: fontStyle };

    // Load font
    // Load font
    try {
        // Special handling for Icon Fonts
        if (fontFamily.includes('Material Symbols') || fontFamily.includes('Material Icons')) {
            // Material Symbols usually work best with specific weights or Regular
            // Ensure we try to load the exact font family requested or a known fallback
            await figma.loadFontAsync({ family: fontFamily, style: 'Regular' });
            fontToLoad = { family: fontFamily, style: 'Regular' };
        } else if (fontFamily.includes('Font Awesome')) {
            // Font Awesome often needs specific styles (Solid, Regular, Brands)
            // This is harder to guess, but we can try common ones
            await figma.loadFontAsync(fontToLoad);
        } else {
            await figma.loadFontAsync(fontToLoad);
        }
    } catch (e) {
        console.warn(`Font ${fontFamily} ${fontStyle} not available, trying fallbacks`);

        try {
            // Fallback 1: Try Regular if specific weight failed
            if (fontStyle !== 'Regular') {
                fontToLoad = { family: fontFamily, style: 'Regular' };
                await figma.loadFontAsync(fontToLoad);
            } else {
                throw new Error('Regular failed');
            }
        } catch (e2) {
            // Fallback 2: Inter
            console.warn(`Falling back to Inter`);
            fontToLoad = { family: 'Inter', style: 'Regular' };
            await figma.loadFontAsync(fontToLoad);
        }
    }

    const text = figma.createText();

    // Set name
    text.name = element.tag + (element.id ? `#${element.id}` : '');

    // Set font first (must be loaded)
    text.fontName = fontToLoad;

    // Set text content
    text.characters = element.textContent || '';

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
        text.textAlignHorizontal = getTextAlign(styles.textAlign);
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

/**
 * Map CSS text-align to Figma alignment
 */
function getTextAlign(align: string): 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFIED' {
    const a = align.toLowerCase();
    if (a === 'center') return 'CENTER';
    if (a === 'right' || a === 'end') return 'RIGHT';
    if (a === 'justify') return 'JUSTIFIED';
    return 'LEFT';
}

/**
 * Generate a short, meaningful name for the node
 */
function getNodeName(element: ParsedElement): string {
    // 1. ID (highest priority)
    if (element.id) return `#${element.id}`;

    // 2. Attributes like data-name, aria-label, title
    if (element.attributes['data-name']) return element.attributes['data-name'];
    if (element.attributes['aria-label']) return element.attributes['aria-label'];
    if (element.attributes['title']) return element.attributes['title'];
    if (element.attributes['name']) return element.attributes['name'];

    // 3. Semantic Tags
    const tag = element.tag.toLowerCase();
    const semanticNames: Record<string, string> = {
        'button': 'Button',
        'input': 'Input',
        'select': 'Select',
        'textarea': 'Textarea',
        'nav': 'Navigation',
        'header': 'Header',
        'footer': 'Footer',
        'section': 'Section',
        'article': 'Article',
        'aside': 'Aside',
        'main': 'Main',
        'form': 'Form',
        'img': 'Image',
        'svg': 'Icon',
        'h1': 'Heading 1',
        'h2': 'Heading 2',
        'h3': 'Heading 3',
        'h4': 'Heading 4',
        'h5': 'Heading 5',
        'h6': 'Heading 6',
        'p': 'Paragraph',
        'a': 'Link',
        'ul': 'List',
        'ol': 'Ordered List',
        'li': 'List Item',
        'table': 'Table',
        'tr': 'Row',
        'td': 'Cell',
        'th': 'Header Cell'
    };

    if (semanticNames[tag]) return semanticNames[tag];

    // 4. Classes (First meaningful class)
    if (element.classes.length > 0) {
        // Use the first class, but limit length
        const firstClass = element.classes[0];
        if (firstClass.length > 20) {
            return `${tag}.${firstClass.substring(0, 20)}...`;
        }
        return `${tag}.${firstClass}`;
    }

    // 5. Default
    return tag.charAt(0).toUpperCase() + tag.slice(1);
}
