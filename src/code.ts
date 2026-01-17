// src/code.ts
// Main plugin code (runs in Figma sandbox)

import { ImportUrlMessage, ImportHtmlMessage, ImportOptions } from './types';
import { parseHTML } from './parser/htmlParser';
import { processStyles } from './parser/cssProcessor';
import { generateNodes } from './figma/nodeGenerator';

// Show the plugin UI
figma.showUI(__html__, {
    width: 400,
    height: 600,
    themeColors: true,
});

// Handle messages from UI
figma.ui.onmessage = async (msg: ImportUrlMessage | ImportHtmlMessage | { type: 'cancel' }) => {
    try {
        if (msg.type === 'cancel') {
            figma.closePlugin();
            return;
        }

        if (msg.type === 'import-url') {
            await handleImportUrl(msg);
        } else if (msg.type === 'import-html') {
            await handleImportHtml(msg);
        }
    } catch (error) {
        figma.ui.postMessage({
            type: 'error',
            message: error instanceof Error ? error.message : 'Unknown error occurred',
        });
    }
};

/**
 * Handle import from URL
 */
async function handleImportUrl(msg: ImportUrlMessage) {
    const { url, options } = msg.payload;

    // Send progress update
    figma.ui.postMessage({
        type: 'progress',
        payload: { percent: 10, message: 'Fetching URL...' },
    });

    // Fetch HTML from URL
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to fetch URL: ${response.statusText}`);
    }
    const html = await response.text();

    // Process HTML
    await processHTML(html, options);
}

/**
 * Handle import from HTML code
 */
async function handleImportHtml(msg: ImportHtmlMessage) {
    const { html, options } = msg.payload;
    await processHTML(html, options);
}

/**
 * Process HTML and generate Figma nodes
 */
async function processHTML(html: string, options: ImportOptions) {
    // Parse HTML
    figma.ui.postMessage({
        type: 'progress',
        payload: { percent: 30, message: 'Parsing HTML...' },
    });

    const elements = parseHTML(html);

    if (elements.length === 0) {
        throw new Error('No valid elements found in HTML');
    }

    // Process styles for each element
    figma.ui.postMessage({
        type: 'progress',
        payload: { percent: 50, message: 'Processing styles...' },
    });

    function processElementStyles(element: typeof elements[0]): void {
        element.styles = processStyles(element, options.library);
        element.children.forEach(processElementStyles);
    }

    elements.forEach(processElementStyles);

    // Generate Figma nodes
    figma.ui.postMessage({
        type: 'progress',
        payload: { percent: 70, message: 'Generating Figma nodes...' },
    });

    const nodes = await generateNodes(elements, options);

    // Position and select nodes
    if (nodes.length > 0) {
        // Arrange nodes vertically
        let yOffset = 0;
        for (const node of nodes) {
            node.x = 0;
            node.y = yOffset;
            yOffset += node.height + 20;
        }

        // Select created nodes
        figma.currentPage.selection = nodes;
        figma.viewport.scrollAndZoomIntoView(nodes);
    }

    // Complete
    figma.ui.postMessage({
        type: 'progress',
        payload: { percent: 100, message: 'Complete!' },
    });

    figma.ui.postMessage({
        type: 'success',
        message: `Successfully imported ${nodes.length} element(s)`,
    });

    // Close plugin after a short delay
    setTimeout(() => {
        figma.closePlugin('HTML imported successfully! ✨');
    }, 1500);
}
