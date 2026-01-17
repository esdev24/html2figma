// src/ui/ui.ts
// Plugin UI code (runs in browser context)

import { ImportOptions, LibraryType, ViewportType } from '../types';

// State
let currentTab: 'url' | 'code' = 'url';
let selectedLibrary: LibraryType = 'tailwind';
let selectedViewport: ViewportType = 'desktop';
let customWidth = 1440;
let customHeight = 900;

// Initialize UI
document.addEventListener('DOMContentLoaded', () => {
    initializeUI();
    setupEventListeners();
});

function initializeUI() {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
    <div class="header">
      <h1>HTML2Figma Pro</h1>
      <p>Convert HTML to Figma designs</p>
    </div>

    <!-- Tabs -->
    <div class="tabs">
      <button class="tab active" data-tab="url">From URL</button>
      <button class="tab" data-tab="code">From Code</button>
    </div>

    <!-- Tab: From URL -->
    <div class="tab-content active" data-content="url">
      <div class="form-group">
        <label for="url-input">Website URL</label>
        <input type="url" id="url-input" placeholder="https://example.com" />
      </div>
    </div>

    <!-- Tab: From Code -->
    <div class="tab-content" data-content="code">
      <div class="form-group">
        <label for="html-input">HTML Code</label>
        <textarea id="html-input" placeholder="Paste your HTML code here..."></textarea>
      </div>
    </div>

    <!-- Library Selection -->
    <div class="form-group">
      <label for="library-select">Component Library</label>
      <select id="library-select">
        <option value="tailwind">TailwindCSS</option>
        <option value="bootstrap">Bootstrap 5</option>
        <option value="material">Material UI</option>
        <option value="chakra">Chakra UI</option>
        <option value="vanilla">Vanilla CSS</option>
      </select>
    </div>

    <!-- Viewport Selection -->
    <div class="form-group">
      <label>Viewport Size</label>
      <div class="viewport-options">
        <button class="viewport-btn active" data-viewport="desktop">
          Desktop<br><small>1440px</small>
        </button>
        <button class="viewport-btn" data-viewport="tablet">
          Tablet<br><small>768px</small>
        </button>
        <button class="viewport-btn" data-viewport="mobile">
          Mobile<br><small>375px</small>
        </button>
        <button class="viewport-btn" data-viewport="custom">
          Custom
        </button>
      </div>
      <div class="viewport-custom">
        <input type="number" id="custom-width" placeholder="Width" value="1440" />
        <input type="number" id="custom-height" placeholder="Height" value="900" />
      </div>
    </div>

    <!-- Advanced Options -->
    <div class="advanced-options">
      <div class="advanced-toggle">
        <span>Advanced Options</span>
      </div>
      <div class="advanced-content">
        <div class="checkbox-group">
          <input type="checkbox" id="include-images" checked />
          <label for="include-images">Include images</label>
        </div>
        <div class="checkbox-group">
          <input type="checkbox" id="auto-layout" checked />
          <label for="auto-layout">Generate Auto Layout</label>
        </div>
        <div class="checkbox-group">
          <input type="checkbox" id="local-styles" />
          <label for="local-styles">Create Local Styles</label>
        </div>
      </div>
    </div>

    <!-- Progress -->
    <div class="progress-container">
      <div class="progress-bar">
        <div class="progress-fill"></div>
      </div>
      <div class="progress-text">Processing...</div>
    </div>

    <!-- Alert -->
    <div class="alert"></div>

    <!-- Actions -->
    <div class="button-group">
      <button class="btn-secondary" id="cancel-btn">Cancel</button>
      <button class="btn-primary" id="import-btn">Import to Figma</button>
    </div>
  `;
}

function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;
            const tabName = target.dataset.tab as 'url' | 'code';
            switchTab(tabName);
        });
    });

    // Library selection
    const librarySelect = document.getElementById('library-select') as HTMLSelectElement;
    librarySelect?.addEventListener('change', (e) => {
        selectedLibrary = (e.target as HTMLSelectElement).value as LibraryType;
    });

    // Viewport selection
    document.querySelectorAll('.viewport-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;
            const viewport = target.dataset.viewport as ViewportType;
            selectViewport(viewport);
        });
    });

    // Custom viewport inputs
    const customWidthInput = document.getElementById('custom-width') as HTMLInputElement;
    const customHeightInput = document.getElementById('custom-height') as HTMLInputElement;

    customWidthInput?.addEventListener('input', (e) => {
        customWidth = parseInt((e.target as HTMLInputElement).value) || 1440;
    });

    customHeightInput?.addEventListener('input', (e) => {
        customHeight = parseInt((e.target as HTMLInputElement).value) || 900;
    });

    // Advanced options toggle
    const advancedToggle = document.querySelector('.advanced-toggle');
    const advancedContent = document.querySelector('.advanced-content');

    advancedToggle?.addEventListener('click', () => {
        advancedToggle.classList.toggle('open');
        advancedContent?.classList.toggle('open');
    });

    // Import button
    const importBtn = document.getElementById('import-btn');
    importBtn?.addEventListener('click', handleImport);

    // Cancel button
    const cancelBtn = document.getElementById('cancel-btn');
    cancelBtn?.addEventListener('click', () => {
        parent.postMessage({ pluginMessage: { type: 'cancel' } }, '*');
    });

    // Listen for messages from plugin
    window.onmessage = (event) => {
        const msg = event.data.pluginMessage;
        if (!msg) return;

        if (msg.type === 'progress') {
            updateProgress(msg.payload.percent, msg.payload.message);
        } else if (msg.type === 'success') {
            showAlert(msg.message, 'success');
            hideProgress();
        } else if (msg.type === 'error') {
            showAlert(msg.message, 'error');
            hideProgress();
            enableImportButton();
        }
    };
}

function switchTab(tab: 'url' | 'code') {
    currentTab = tab;

    // Update tab buttons
    document.querySelectorAll('.tab').forEach(t => {
        t.classList.toggle('active', t.getAttribute('data-tab') === tab);
    });

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.getAttribute('data-content') === tab);
    });
}

function selectViewport(viewport: ViewportType) {
    selectedViewport = viewport;

    // Update viewport buttons
    document.querySelectorAll('.viewport-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-viewport') === viewport);
    });

    // Show/hide custom inputs
    const customInputs = document.querySelector('.viewport-custom');
    customInputs?.classList.toggle('active', viewport === 'custom');
}

function handleImport() {
    const options = getImportOptions();

    if (currentTab === 'url') {
        const urlInput = document.getElementById('url-input') as HTMLInputElement;
        const url = urlInput.value.trim();

        if (!url) {
            showAlert('Please enter a URL', 'error');
            return;
        }

        if (!isValidUrl(url)) {
            showAlert('Please enter a valid URL', 'error');
            return;
        }

        disableImportButton();
        showProgress(0, 'Starting import...');

        parent.postMessage({
            pluginMessage: {
                type: 'import-url',
                payload: { url, options },
            },
        }, '*');
    } else {
        const htmlInput = document.getElementById('html-input') as HTMLTextAreaElement;
        const html = htmlInput.value.trim();

        if (!html) {
            showAlert('Please enter HTML code', 'error');
            return;
        }

        disableImportButton();
        showProgress(0, 'Starting import...');

        parent.postMessage({
            pluginMessage: {
                type: 'import-html',
                payload: { html, options },
            },
        }, '*');
    }
}

function getImportOptions(): ImportOptions {
    const includeImages = (document.getElementById('include-images') as HTMLInputElement).checked;
    const autoLayout = (document.getElementById('auto-layout') as HTMLInputElement).checked;
    const localStyles = (document.getElementById('local-styles') as HTMLInputElement).checked;

    let width = 1440;
    let height = 900;

    if (selectedViewport === 'desktop') {
        width = 1440;
        height = 900;
    } else if (selectedViewport === 'tablet') {
        width = 768;
        height = 1024;
    } else if (selectedViewport === 'mobile') {
        width = 375;
        height = 667;
    } else if (selectedViewport === 'custom') {
        width = customWidth;
        height = customHeight;
    }

    return {
        library: selectedLibrary,
        viewport: {
            type: selectedViewport,
            width,
            height,
        },
        includeImages,
        generateAutoLayout: autoLayout,
        createLocalStyles: localStyles,
    };
}

function isValidUrl(url: string): boolean {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

function showProgress(percent: number, message: string) {
    const container = document.querySelector('.progress-container');
    const fill = document.querySelector('.progress-fill') as HTMLElement;
    const text = document.querySelector('.progress-text');

    container?.classList.add('active');
    if (fill) fill.style.width = `${percent}%`;
    if (text) text.textContent = message;
}

function hideProgress() {
    const container = document.querySelector('.progress-container');
    container?.classList.remove('active');
}

function showAlert(message: string, type: 'success' | 'error') {
    const alert = document.querySelector('.alert');
    if (!alert) return;

    alert.textContent = message;
    alert.className = `alert ${type} active`;

    setTimeout(() => {
        alert.classList.remove('active');
    }, 5000);
}

function disableImportButton() {
    const btn = document.getElementById('import-btn') as HTMLButtonElement;
    if (btn) {
        btn.disabled = true;
        btn.textContent = 'Importing...';
    }
}

function enableImportButton() {
    const btn = document.getElementById('import-btn') as HTMLButtonElement;
    if (btn) {
        btn.disabled = false;
        btn.textContent = 'Import to Figma';
    }
}
