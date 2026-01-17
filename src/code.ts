// src/code.ts
// Main plugin code (runs in Figma sandbox)

import { CreateNodesMessage, FetchRequestMessage } from './types';
import { generateNodes } from './figma/nodeGenerator';

// Show the plugin UI
figma.showUI(__html__, {
    width: 400,
    height: 600,
    themeColors: true,
});

// Handle messages from UI
figma.ui.onmessage = async (msg: CreateNodesMessage | FetchRequestMessage | { type: 'cancel' }) => {
    try {
        if (msg.type === 'cancel') {
            figma.closePlugin();
            return;
        }

        if (msg.type === 'create-nodes') {
            await handleCreateNodes(msg as CreateNodesMessage);
        } else if (msg.type === 'fetch-request') {
            await handleFetchRequest(msg as FetchRequestMessage);
        }
    } catch (error) {
        figma.ui.postMessage({
            type: 'error',
            message: error instanceof Error ? error.message : 'Unknown error occurred',
        });
    }
};

/**
 * Handle fetch request from UI
 */
async function handleFetchRequest(msg: FetchRequestMessage) {
    const { url, responseType } = msg.payload;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            // If the response is not ok, we might still want to return the error body or throw
            // For now, let's throw to be handled by the catch block
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        let data;

        if (responseType === 'arraybuffer') {
            const buffer = await response.arrayBuffer();
            data = new Uint8Array(buffer);
        } else {
            data = await response.text();
        }

        figma.ui.postMessage({
            type: 'fetch-response',
            payload: {
                url,
                data,
                contentType: response.headers?.get ? response.headers.get('content-type') : undefined
            }
        });
    } catch (error) {
        figma.ui.postMessage({
            type: 'error',
            message: `Failed to fetch ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`
        });
    }
}

/**
 * Handle creation of nodes from parsed elements
 */
async function handleCreateNodes(msg: CreateNodesMessage) {
    const { elements, options } = msg.payload;

    // Generate Figma nodes
    figma.ui.postMessage({
        type: 'progress',
        payload: { percent: 80, message: 'Generating Figma nodes...' },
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
