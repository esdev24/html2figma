// src/libraries/index.ts
// Library mapper registry and interface

import { ComputedStyles, LibraryType, RGBAColor } from '../types';
import { TailwindMapper } from './tailwind';
import { BootstrapMapper } from './bootstrap';
import { VanillaMapper } from './vanilla';

/**
 * Interface for library mappers
 */
export interface LibraryMapper {
    name: string;
    type: LibraryType;

    /**
     * Detect if HTML uses this library
     */
    detectLibrary(html: string): boolean;

    /**
     * Map CSS classes to computed styles
     */
    mapClasses(classes: string[], element?: string): Partial<ComputedStyles>;

    /**
     * Get color palette for the library
     */
    getColorPalette(): Array<{ name: string; color: RGBAColor }>;

    /**
     * Get typography styles for the library
     */
    getTypography(): Array<{ name: string; fontSize: number; fontWeight: number; lineHeight: number }>;
}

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

export { TailwindMapper, BootstrapMapper, VanillaMapper };
