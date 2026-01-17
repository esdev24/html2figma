// src/libraries/vanilla.ts
// Vanilla CSS mapper (processes inline styles and computed styles)

import { ComputedStyles, LibraryType, RGBAColor } from '../types';
import { LibraryMapper } from './index';

export class VanillaMapper implements LibraryMapper {
    name = 'Vanilla CSS';
    type: LibraryType = 'vanilla';

    detectLibrary(_html: string): boolean {
        // Vanilla is the fallback, always returns true
        return true;
    }

    mapClasses(_classes: string[]): Partial<ComputedStyles> {
        // Vanilla mapper doesn't process classes, only inline styles
        // This will be handled by the CSS processor
        return {};
    }

    getColorPalette(): Array<{ name: string; color: RGBAColor }> {
        // Basic web-safe colors
        return [
            { name: 'black', color: { r: 0, g: 0, b: 0, a: 1 } },
            { name: 'white', color: { r: 1, g: 1, b: 1, a: 1 } },
            { name: 'red', color: { r: 1, g: 0, b: 0, a: 1 } },
            { name: 'green', color: { r: 0, g: 0.5, b: 0, a: 1 } },
            { name: 'blue', color: { r: 0, g: 0, b: 1, a: 1 } },
            { name: 'yellow', color: { r: 1, g: 1, b: 0, a: 1 } },
            { name: 'cyan', color: { r: 0, g: 1, b: 1, a: 1 } },
            { name: 'magenta', color: { r: 1, g: 0, b: 1, a: 1 } },
            { name: 'gray', color: { r: 0.5, g: 0.5, b: 0.5, a: 1 } },
        ];
    }

    getTypography(): Array<{ name: string; fontSize: number; fontWeight: number; lineHeight: number }> {
        return [
            { name: 'default', fontSize: 16, fontWeight: 400, lineHeight: 24 },
        ];
    }
}
