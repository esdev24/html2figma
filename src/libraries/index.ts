// src/libraries/index.ts
// Library mapper registry and interface

import { LibraryType, LibraryMapper } from '../types';
import { TailwindMapper } from './tailwind';
import { BootstrapMapper } from './bootstrap';
import { VanillaMapper } from './vanilla';

// Registry of available mappers
const mappers: Record<LibraryType, LibraryMapper> = {
    tailwind: new TailwindMapper(),
    bootstrap: new BootstrapMapper(),
    vanilla: new VanillaMapper(),
    material: new VanillaMapper(), // TODO: Implement Material UI mapper
    chakra: new VanillaMapper(), // TODO: Implement Chakra UI mapper
};

/**
 * Get mapper for a specific library type
 */
export function getMapper(type: LibraryType): LibraryMapper {
    return mappers[type] || mappers.vanilla;
}

/**
 * Auto-detect library from HTML content
 */
export function detectLibrary(html: string): LibraryType {
    // Check TailwindCSS patterns
    if (mappers.tailwind.detectLibrary(html)) {
        return 'tailwind';
    }

    // Check Bootstrap patterns
    if (mappers.bootstrap.detectLibrary(html)) {
        return 'bootstrap';
    }

    // Default to vanilla
    return 'vanilla';
}

export * from './tailwind';
export * from './bootstrap';
export * from './vanilla';
