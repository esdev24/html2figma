# Contribuir a HTML2Figma Pro

¡Gracias por tu interés en contribuir! 🎉

## Cómo Contribuir

### Reportar Bugs

1. Verifica que el bug no haya sido reportado antes en [Issues](../../issues)
2. Crea un nuevo issue con:
   - Descripción clara del problema
   - Pasos para reproducir
   - Comportamiento esperado vs actual
   - Screenshots si es posible
   - Versión de Figma

### Sugerir Nuevas Características

1. Abre un issue describiendo:
   - El problema que resuelve
   - Cómo debería funcionar
   - Ejemplos de uso

### Pull Requests

1. Fork el repositorio
2. Crea una rama desde `main`:
   ```bash
   git checkout -b feature/mi-nueva-caracteristica
   ```
3. Haz tus cambios siguiendo las guías de estilo
4. Asegúrate de que el código pase lint:
   ```bash
   npm run lint
   ```
5. Haz commit de tus cambios:
   ```bash
   git commit -m "feat: descripción de la característica"
   ```
6. Push a tu fork:
   ```bash
   git push origin feature/mi-nueva-caracteristica
   ```
7. Abre un Pull Request

## Guías de Estilo

### Código TypeScript

- Usa TypeScript estricto
- Sigue las reglas de ESLint configuradas
- Documenta funciones públicas con JSDoc
- Usa nombres descriptivos para variables y funciones

### Commits

Usa [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Nueva característica
- `fix:` Corrección de bug
- `docs:` Cambios en documentación
- `style:` Formato, sin cambios de código
- `refactor:` Refactorización de código
- `test:` Agregar o modificar tests
- `chore:` Mantenimiento

### Estructura de Archivos

```
src/
├── code.ts              # Código principal del plugin
├── types/               # Definiciones de tipos
├── utils/               # Utilidades compartidas
├── parser/              # Parsers HTML/CSS
├── libraries/           # Mappers de librerías
├── figma/               # Generadores de nodos Figma
└── ui/                  # Interfaz de usuario
```

## Desarrollo Local

1. Clona el repositorio:
   ```bash
   git clone https://github.com/tu-usuario/html2figma-pro.git
   cd html2figma-pro
   ```

2. Instala dependencias:
   ```bash
   npm install
   ```

3. Inicia watch mode:
   ```bash
   npm run watch
   ```

4. En Figma Desktop:
   - Plugins > Development > Import plugin from manifest
   - Selecciona `manifest.json`

## Áreas que Necesitan Ayuda

- [ ] Implementar mapper de Material UI
- [ ] Implementar mapper de Chakra UI
- [ ] Soporte para CSS Grid
- [ ] Soporte para gradientes CSS
- [ ] Creación automática de Local Styles
- [ ] Soporte para SVG
- [ ] Tests unitarios
- [ ] Documentación adicional

## Preguntas

Si tienes preguntas, abre un issue con la etiqueta `question`.

¡Gracias por contribuir! 🚀
