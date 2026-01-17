import { ParsedElement, ComputedStyles, RGBAColor } from '../types';
import { parseColor } from '../utils/colorUtils';

/**
 * Extract computed styles from HTML by rendering it in a hidden iframe
 */
export async function extractComputedStyles(
    html: string,
    fetchProxy: (url: string) => Promise<string>,
    baseUrl?: string
): Promise<ParsedElement[]> {
    // 1. Pre-process HTML to handle external stylesheets
    const processedHtml = await processExternalStylesheets(html, fetchProxy, baseUrl);

    // 2. Create hidden iframe
    const iframe = document.createElement('iframe');
    // We need some size to allow layout calculations
    iframe.style.position = 'absolute';
    iframe.style.left = '-9999px';
    iframe.style.width = '1280px';
    iframe.style.height = '800px';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    return new Promise((resolve, reject) => {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!doc) {
            document.body.removeChild(iframe);
            reject(new Error('Cannot access iframe document'));
            return;
        }

        // 3. Write HTML
        doc.open();
        doc.write(processedHtml);
        doc.close();

        // 4. Wait for resources to load
        iframe.onload = async () => {
            try {
                // Wait for fonts to load in the iframe
                if (doc.fonts) {
                    await doc.fonts.ready;
                }

                // 5. Traverse and extract styles
                const elements: ParsedElement[] = [];
                // Skip script/style tags in the output
                for (const child of Array.from(doc.body.children)) {
                    const parsed = parseElement(child as HTMLElement, iframe.contentWindow!);
                    if (parsed) elements.push(parsed);
                }

                document.body.removeChild(iframe);
                resolve(elements);
            } catch (e) {
                document.body.removeChild(iframe);
                reject(e);
            }
        };

        // Fallback timeout
        setTimeout(() => {
            if (document.body.contains(iframe)) {
                console.warn('Iframe load timeout, extracting what we have');
                try {
                    const elements: ParsedElement[] = [];
                    for (const child of Array.from(doc.body.children)) {
                        const parsed = parseElement(child as HTMLElement, iframe.contentWindow!);
                        if (parsed) elements.push(parsed);
                    }
                    document.body.removeChild(iframe);
                    resolve(elements);
                } catch (e) {
                    document.body.removeChild(iframe);
                    reject(e);
                }
            }
        }, 5000);
    });
}

/**
 * Find and fetch external stylesheets, replacing them with inline <style> tags
 */
async function processExternalStylesheets(
    html: string,
    fetchProxy: (url: string) => Promise<string>,
    baseUrl?: string
): Promise<string> {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));

    await Promise.all(links.map(async (link) => {
        const href = link.getAttribute('href');
        if (href) {
            try {
                // Resolve relative URLs if needed (assuming base URL is provided or absolute)
                // For now, assume absolute or handle simple cases
                // Resolve relative URLs
                let fullUrl = href;
                if (baseUrl) {
                    try {
                        fullUrl = new URL(href, baseUrl).href;
                    } catch (e) {
                        // If resolution fails, try using href as is
                    }
                }

                // Skip if it's not a valid URL (e.g. data URI handled by browser)
                if (fullUrl.startsWith('data:')) return;

                const css = await fetchProxy(fullUrl);
                const style = doc.createElement('style');
                style.textContent = css;
                link.replaceWith(style);
            } catch (e) {
                console.warn(`Failed to fetch stylesheet ${href}`, e);
                // Leave it as is, maybe browser can load it if no CORS
            }
        }
    }));

    // Also handle images? For now, let browser try to load them.
    // If we want to proxy images, we'd need to replace src with base64 or blob URLs.

    // Auto-inject common icon fonts if missing
    if (!html.includes('googleapis.com/icon?family=Material+Icons') &&
        (html.includes('material-icons') || html.includes('Material Icons'))) {
        const link = doc.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/icon?family=Material+Icons';
        doc.head.appendChild(link);
    }

    if (!html.includes('googleapis.com/css2?family=Material+Symbols+Outlined') &&
        html.includes('material-symbols-outlined')) {
        const link = doc.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200';
        doc.head.appendChild(link);
    }

    if (!html.includes('googleapis.com/css2?family=Material+Symbols+Rounded') &&
        html.includes('material-symbols-rounded')) {
        const link = doc.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200';
        doc.head.appendChild(link);
    }

    if (!html.includes('googleapis.com/css2?family=Material+Symbols+Sharp') &&
        html.includes('material-symbols-sharp')) {
        const link = doc.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Sharp:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200';
        doc.head.appendChild(link);
    }

    // Auto-inject Tailwind CSS if detected and missing
    if (!html.includes('cdn.tailwindcss.com') && !html.includes('tailwindcss') && detectTailwind(html)) {
        const script = doc.createElement('script');
        script.src = 'https://cdn.tailwindcss.com';
        doc.head.appendChild(script);
    }

    return doc.documentElement.outerHTML;
}

/**
 * Parse a single element and extract computed styles
 */
function parseElement(element: HTMLElement, window: Window): ParsedElement | null {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'LINK', 'META', 'TITLE'].includes(element.tagName)) {
        return null;
    }

    const computed = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();

    // Check visibility
    if (computed.display === 'none' || computed.visibility === 'hidden' || parseFloat(computed.opacity) === 0) {
        // We might still want to parse it if children are visible? 
        // For simplicity, skip invisible elements unless they take space (visibility: hidden)
        if (computed.display === 'none') return null;
    }

    const styles: ComputedStyles = {
        display: computed.display,
        position: computed.position,
        width: rect.width,
        height: rect.height,

        // Spacing
        paddingTop: parseFloat(computed.paddingTop),
        paddingRight: parseFloat(computed.paddingRight),
        paddingBottom: parseFloat(computed.paddingBottom),
        paddingLeft: parseFloat(computed.paddingLeft),

        marginTop: parseFloat(computed.marginTop),
        marginRight: parseFloat(computed.marginRight),
        marginBottom: parseFloat(computed.marginBottom),
        marginLeft: parseFloat(computed.marginLeft),

        // Flex
        flexDirection: computed.flexDirection as 'row' | 'column',
        justifyContent: computed.justifyContent,
        alignItems: computed.alignItems,
        flexWrap: computed.flexWrap,
        gap: parseFloat(computed.gap) || 0,

        // Background
        backgroundColor: parseColor(computed.backgroundColor) || undefined,

        // Border
        borderWidth: parseFloat(computed.borderWidth),
        borderColor: parseColor(computed.borderColor) || undefined,
        borderRadius: parseFloat(computed.borderRadius),

        // Typography
        fontFamily: computed.fontFamily,
        fontSize: parseFloat(computed.fontSize),
        fontWeight: computed.fontWeight,
        lineHeight: parseFloat(computed.lineHeight) || undefined, // might be 'normal'
        letterSpacing: parseFloat(computed.letterSpacing) || 0,
        textAlign: computed.textAlign as any,
        color: parseColor(computed.color) || undefined,
        textTransform: computed.textTransform,
        textDecoration: computed.textDecoration,

        // Effects
        opacity: parseFloat(computed.opacity),
        boxShadow: parseBoxShadow(computed.boxShadow),
        filter: computed.filter !== 'none' ? computed.filter : undefined,
        backdropFilter: (computed as any).backdropFilter !== 'none' ? (computed as any).backdropFilter : undefined,
    };

    // Handle background image/gradient if needed
    if (computed.backgroundImage !== 'none') {
        if (computed.backgroundImage.includes('linear-gradient')) {
            const gradient = parseLinearGradient(computed.backgroundImage);
            if (gradient) {
                styles.backgroundGradient = gradient;
            }
        }
    }

    // Check for SVG
    let svgContent: string | undefined;
    if (element.tagName === 'SVG') {
        svgContent = element.outerHTML;
    }

    const parsed: ParsedElement = {
        tag: element.tagName.toLowerCase(),
        id: element.id || undefined,
        classes: Array.from(element.classList),
        styles: styles,
        children: [],
        attributes: {},
        textContent: undefined,
        svgContent
    };

    // Attributes
    for (const attr of Array.from(element.attributes)) {
        if (!['class', 'id', 'style'].includes(attr.name)) {
            parsed.attributes[attr.name] = attr.value;
        }
    }

    // Text content (direct only)
    let hasText = false;
    for (const node of Array.from(element.childNodes)) {
        if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
            hasText = true;
        }
    }

    if (hasText && element.children.length === 0) {
        parsed.textContent = element.textContent?.trim();
    }

    // Children (skip if SVG)
    if (!svgContent) {
        for (const child of Array.from(element.children)) {
            const childParsed = parseElement(child as HTMLElement, window);
            if (childParsed) {
                parsed.children.push(childParsed);
            }
        }
    }

    return parsed;
}

/**
 * Parse linear gradient string
 */
function parseLinearGradient(css: string): import('../types').GradientValue | undefined {
    try {
        // Remove "linear-gradient(" and closing ")"
        const content = css.match(/linear-gradient\((.*)\)/)?.[1];
        if (!content) return undefined;

        // Split by comma, but respect parenthesis (rgba)
        const parts: string[] = [];
        let current = '';
        let depth = 0;

        for (const char of content) {
            if (char === '(') depth++;
            if (char === ')') depth--;

            if (char === ',' && depth === 0) {
                parts.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        parts.push(current.trim());

        let angle = 180; // Default to bottom
        let stopsStartIndex = 0;

        // Check first part for angle
        if (parts[0].startsWith('to ')) {
            const direction = parts[0].substring(3);
            if (direction === 'top') angle = 0;
            else if (direction === 'bottom') angle = 180;
            else if (direction === 'left') angle = 270;
            else if (direction === 'right') angle = 90;
            else if (direction === 'top right' || direction === 'right top') angle = 45;
            else if (direction === 'bottom right' || direction === 'right bottom') angle = 135;
            else if (direction === 'bottom left' || direction === 'left bottom') angle = 225;
            else if (direction === 'top left' || direction === 'left top') angle = 315;
            stopsStartIndex = 1;
        } else if (parts[0].includes('deg')) {
            angle = parseFloat(parts[0]);
            stopsStartIndex = 1;
        }

        const stops = parts.slice(stopsStartIndex).map((part, index, arr) => {
            // Part is like "rgba(255, 0, 0, 1) 0%" or just color
            const match = part.match(/(rgba?\(.*?\)|#[0-9a-fA-F]+|[a-z]+)(?:\s+([\d.]+%?))?/);
            if (!match) return null;

            const colorStr = match[1];
            const posStr = match[2];

            const color = parseColor(colorStr);
            if (!color) return null;

            let position = 0;
            if (posStr) {
                position = parseFloat(posStr) / 100;
            } else {
                position = index / (arr.length - 1);
            }

            return { color, position };
        }).filter(s => s !== null) as { color: RGBAColor; position: number }[];

        if (stops.length < 2) return undefined;

        return {
            type: 'linear',
            angle,
            stops
        };
    } catch (e) {
        console.warn('Failed to parse gradient', e);
        return undefined;
    }
}

/**
 * Heuristic to detect Tailwind usage
 */
function detectTailwind(html: string): boolean {
    const tailwindPatterns = [
        /class="[^"]*\bp-\d+/,      // padding
        /class="[^"]*\bm-\d+/,      // margin
        /class="[^"]*\bflex/,       // flex
        /class="[^"]*\bgrid/,       // grid
        /class="[^"]*\btext-[a-z]+/, // text color/size
        /class="[^"]*\bbg-[a-z]+/,   // bg color
        /class="[^"]*\bw-\[/,       // arbitrary width
        /class="[^"]*\bh-\[/,       // arbitrary height
        /class="[^"]*\brounded/,    // border radius
        /class="[^"]*\bshadow/      // shadow
    ];

    return tailwindPatterns.some(pattern => pattern.test(html));
}

/**
 * Parse box-shadow string
 */
function parseBoxShadow(css: string): import('../types').ShadowValue[] {
    if (!css || css === 'none') return [];

    const shadows: import('../types').ShadowValue[] = [];

    // Split by comma respecting parenthesis
    const parts: string[] = [];
    let current = '';
    let depth = 0;

    for (const char of css) {
        if (char === '(') depth++;
        if (char === ')') depth--;

        if (char === ',' && depth === 0) {
            parts.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    parts.push(current.trim());

    for (const part of parts) {
        const inset = part.includes('inset');
        const cleanPart = part.replace('inset', '').trim();

        // Extract color
        const colorMatch = cleanPart.match(/(rgba?\(.*?\)|#[0-9a-fA-F]+|[a-z]+)/);
        if (!colorMatch) continue;

        const colorStr = colorMatch[0];
        const color = parseColor(colorStr);
        if (!color) continue;

        // Remove color from string to parse lengths
        const lengthsStr = cleanPart.replace(colorStr, '').trim();
        const lengths = lengthsStr.split(/\s+/).map(s => parseFloat(s));

        // lengths: x, y, [blur], [spread]
        if (lengths.length < 2) continue;

        shadows.push({
            x: lengths[0],
            y: lengths[1],
            blur: lengths[2] || 0,
            spread: lengths[3] || 0,
            color: color,
            inset: inset
        });
    }

    return shadows;
}
