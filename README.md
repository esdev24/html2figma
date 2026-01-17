# HTML2Figma Pro

Un plugin de Figma que convierte código HTML en diseños editables de Figma, con soporte para múltiples librerías de componentes UI.

## 🚀 Características

- ✨ **Importación desde URL o código HTML directo**
- 🎨 **Soporte para múltiples librerías de componentes:**
  - TailwindCSS
  - Bootstrap 5
  - Material UI (próximamente)
  - Chakra UI (próximamente)
  - Vanilla CSS
- 📱 **Múltiples viewports:** Desktop, Tablet, Mobile, Custom
- 🔄 **Auto Layout automático** para elementos flex
- 🖼️ **Importación de imágenes**
- 🎯 **Sin restricciones de importación**

## 📦 Instalación

1. Clona o descarga este repositorio
2. Instala las dependencias:
   ```bash
   npm install
   ```

## 🛠️ Desarrollo

### Build del plugin

```bash
# Build único
npm run build

# Build con watch mode
npm run watch
```

### Estructura del proyecto

```
html2figma/
├── src/
│   ├── code.ts              # Código principal del plugin (Figma sandbox)
│   ├── types/
│   │   └── index.ts         # Definiciones de tipos TypeScript
│   ├── utils/
│   │   ├── colorUtils.ts    # Utilidades de colores
│   │   └── cssUtils.ts      # Utilidades de CSS
│   ├── parser/
│   │   ├── htmlParser.ts    # Parser de HTML
│   │   └── cssProcessor.ts  # Procesador de CSS
│   ├── libraries/
│   │   ├── index.ts         # Registro de mappers
│   │   ├── tailwind.ts      # Mapper de TailwindCSS
│   │   ├── bootstrap.ts     # Mapper de Bootstrap
│   │   └── vanilla.ts       # Mapper de Vanilla CSS
│   ├── figma/
│   │   └── nodeGenerator.ts # Generador de nodos Figma
│   └── ui/
│       ├── ui.ts            # Código de la UI
│       └── styles.css       # Estilos de la UI
├── dist/                    # Archivos compilados
├── scripts/
│   └── build-ui.js          # Script de build de UI
├── manifest.json            # Manifest del plugin
├── package.json
└── tsconfig.json
```

## 🎯 Uso

### En Figma Desktop

1. Abre Figma Desktop
2. Ve a **Plugins > Development > Import plugin from manifest...**
3. Selecciona el archivo `manifest.json` de este proyecto
4. El plugin aparecerá en **Plugins > Development > HTML2Figma Pro**

### Usando el plugin

1. **Desde URL:**
   - Selecciona la pestaña "From URL"
   - Ingresa la URL de la página web
   - Selecciona la librería de componentes
   - Elige el viewport
   - Click en "Import to Figma"

2. **Desde código:**
   - Selecciona la pestaña "From Code"
   - Pega tu código HTML
   - Selecciona la librería de componentes
   - Elige el viewport
   - Click en "Import to Figma"

### Opciones avanzadas

- **Include images:** Importa imágenes desde URLs
- **Generate Auto Layout:** Crea frames con Auto Layout para elementos flex
- **Create Local Styles:** Crea estilos locales de Figma (próximamente)

## 🎨 Librerías soportadas

### TailwindCSS ✅
- Clases utilitarias completas
- Spacing scale (0-96)
- Paleta de colores completa
- Tipografía
- Flexbox y Grid

### Bootstrap 5 ✅
- Clases utilitarias
- Spacing scale (0-5)
- Colores del tema
- Tipografía
- Componentes básicos

### Vanilla CSS ✅
- Estilos inline
- CSS embebido
- Propiedades CSS estándar

### Material UI & Chakra UI 🚧
Próximamente

## 🔧 Desarrollo futuro

- [ ] Soporte completo para Material UI
- [ ] Soporte completo para Chakra UI
- [ ] Creación automática de Local Styles
- [ ] Soporte para CSS Grid
- [ ] Mejoras en el procesamiento de imágenes
- [ ] Soporte para SVG
- [ ] Exportación de componentes como Figma Components

## 📝 Limitaciones conocidas

- No procesa JavaScript ni interactividad
- CSS externo debe estar embebido o inline
- Las imágenes deben ser accesibles públicamente
- No incluye extensión de Chrome (solo importación directa)

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

MIT License - siéntete libre de usar este plugin en tus proyectos.

## 🙏 Agradecimientos

Inspirado por el plugin html.to.design, pero construido desde cero con soporte para múltiples librerías y sin restricciones.

---

**Nota:** Este plugin está en desarrollo activo. Reporta cualquier bug o sugerencia en los issues del repositorio.
