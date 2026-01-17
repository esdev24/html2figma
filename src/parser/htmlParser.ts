// src/parser/htmlParser.ts
// HTML parsing and DOM tree extraction

import { ParsedElement } from '../types';

/**
 * Parse HTML string into a tree of ParsedElements
 */
export function parseHTML(html: string): ParsedElement[] {
    // Create a temporary container
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Parse body content
    const elements: ParsedElement[] = [];

    for (const child of Array.from(doc.body.children)) {
        const parsed = parseElement(child as HTMLElement);
        if (parsed) {
            elements.push(parsed);
        }
    }

    return elements;
}

/**
 * Parse a single HTML element recursively
 */
function parseElement(element: HTMLElement): ParsedElement | null {
    // Skip script and style tags
    if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(element.tagName)) {
        return null;
    }

    const parsed: ParsedElement = {
        tag: element.tagName.toLowerCase(),
        id: element.id || undefined,
        classes: Array.from(element.classList),
        styles: {},
        children: [],
        attributes: {},
    };

    // Extract attributes
    for (const attr of Array.from(element.attributes)) {
        if (attr.name !== 'class' && attr.name !== 'id' && attr.name !== 'style') {
            parsed.attributes[attr.name] = attr.value;
        }
    }

    // Get inline styles
    if (element.style.cssText) {
        parsed.attributes['style'] = element.style.cssText;
    }

    // Extract text content (only direct text nodes)
    const textContent = getDirectTextContent(element);
    if (textContent.trim()) {
        parsed.textContent = textContent.trim();
    }

    // Parse children recursively
    for (const child of Array.from(element.children)) {
        const childParsed = parseElement(child as HTMLElement);
        if (childParsed) {
            parsed.children.push(childParsed);
        }
    }

    return parsed;
}

/**
 * Get only the direct text content of an element (not from children)
 */
function getDirectTextContent(element: HTMLElement): string {
    let text = '';

    for (const node of Array.from(element.childNodes)) {
        if (node.nodeType === Node.TEXT_NODE) {
            text += node.textContent || '';
        }
    }

    return text;
}

/**
 * Extract all images from HTML
 */
export function extractImages(html: string): Array<{ src: string; alt?: string }> {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const images: Array<{ src: string; alt?: string }> = [];

    const imgElements = doc.querySelectorAll('img');

    for (const img of Array.from(imgElements)) {
        if (img.src) {
            images.push({
                src: img.src,
                alt: img.alt || undefined,
            });
        }
    }

    return images;
}

/**
 * Extract embedded CSS from HTML
 */
export function extractCSS(html: string): string {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    let css = '';

    // Extract from <style> tags
    const styleTags = doc.querySelectorAll('style');
    for (const style of Array.from(styleTags)) {
        css += style.textContent + '\n';
    }

    return css;
}

/**
 * Fetch HTML from URL
 */
export async function fetchHTML(url: string): Promise<string> {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.text();
    } catch (error) {
        throw new Error(`Failed to fetch URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
