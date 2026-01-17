// src/types/index.ts
// Type definitions for HTML2Figma plugin

export type LibraryType = 'tailwind' | 'bootstrap' | 'material' | 'chakra' | 'vanilla';
export type ViewportType = 'desktop' | 'tablet' | 'mobile' | 'custom';

export interface ViewportConfig {
    type: ViewportType;
    width: number;
    height: number;
}

export interface ImportOptions {
    library: LibraryType;
    viewport: ViewportConfig;
    includeImages: boolean;
    generateAutoLayout: boolean;
    createLocalStyles: boolean;
}

export interface ParsedElement {
    tag: string;
    id?: string;
    classes: string[];
    styles: ComputedStyles;
    children: ParsedElement[];
    textContent?: string;
    attributes: Record<string, string>;
}

export interface ComputedStyles {
    // Layout
    display?: string;
    position?: string;
    width?: number | 'auto';
    height?: number | 'auto';
    minWidth?: number;
    minHeight?: number;
    maxWidth?: number;
    maxHeight?: number;

    // Spacing
    padding?: number | SpacingValue;
    paddingTop?: number;
    paddingRight?: number;
    paddingBottom?: number;
    paddingLeft?: number;
    margin?: number | SpacingValue;
    marginTop?: number;
    marginRight?: number;
    marginBottom?: number;
    marginLeft?: number;
    gap?: number;

    // Flexbox
    flexDirection?: 'row' | 'column';
    justifyContent?: string;
    alignItems?: string;
    flexWrap?: string;
    flexGrow?: number;
    flexShrink?: number;

    // Background
    backgroundColor?: RGBAColor;
    backgroundGradient?: GradientValue;
    backgroundImage?: string;

    // Border
    borderWidth?: number;
    borderColor?: RGBAColor;
    borderRadius?: number | RadiusValue;
    borderTopLeftRadius?: number;
    borderTopRightRadius?: number;
    borderBottomLeftRadius?: number;
    borderBottomRightRadius?: number;

    // Typography
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: number | string;
    lineHeight?: number | string;
    letterSpacing?: number;
    textAlign?: 'left' | 'center' | 'right' | 'justify';
    color?: RGBAColor;
    textDecoration?: string;
    textTransform?: string;

    // Effects
    opacity?: number;
    boxShadow?: ShadowValue[];

    // Transform
    transform?: string;
}

export interface RGBAColor {
    r: number;
    g: number;
    b: number;
    a: number;
}

export interface SpacingValue {
    top: number;
    right: number;
    bottom: number;
    left: number;
}

export interface RadiusValue {
    topLeft: number;
    topRight: number;
    bottomLeft: number;
    bottomRight: number;
}

export interface GradientValue {
    type: 'linear' | 'radial';
    angle?: number;
    stops: { color: RGBAColor; position: number }[];
}

export interface ShadowValue {
    x: number;
    y: number;
    blur: number;
    spread: number;
    color: RGBAColor;
    inset?: boolean;
}

// Messages between UI and plugin code
export interface PluginMessage {
    type: 'import-url' | 'import-html' | 'set-options' | 'cancel' | 'progress';
    payload?: unknown;
}

export interface ImportUrlMessage extends PluginMessage {
    type: 'import-url';
    payload: {
        url: string;
        options: ImportOptions;
    };
}

export interface ImportHtmlMessage extends PluginMessage {
    type: 'import-html';
    payload: {
        html: string;
        css?: string;
        options: ImportOptions;
    };
}

export interface ProgressMessage extends PluginMessage {
    type: 'progress';
    payload: {
        percent: number;
        message: string;
    };
}
