# CodeSynth

Прототип 3D-визуализатора структуры репозитория. Проект превращает папки в районы, файлы в здания, а импорты в светящиеся связи внутри интерактивной сцены на `React + Three.js + React Three Fiber`.

## Что уже есть

- 3D-сцена с районами, зданиями и связями между файлами
- `LayoutEngine` на чистом TypeScript
- парсер JSON-структуры репозитория
- загрузка локальной папки через browser directory picker
- tooltip по файлам
- выбор файла с fly-over камерой
- фильтры по расширениям файлов
- shader-сетка на земле

## Tech Stack

- React 19
- TypeScript
- Vite
- Three.js
- React Three Fiber
- Drei
- GSAP

## Быстрый старт

### 1. Установить зависимости

```bash
npm install
```

### 2. Запустить dev-сервер

```bash
npm run dev
```

### 3. Открыть приложение

По умолчанию Vite поднимет локальный адрес вроде:

```bash
http://localhost:5173
```

### 4. Загрузить папку проекта

В интерфейсе нажмите `Select folder` и выберите локальную директорию. После этого сцена перестроится по реальной файловой структуре выбранной папки.

## Полезные команды

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Структура проекта

```text
src/
  components/   # 3D и UI-компоненты сцены
  data/         # моковые данные репозитория
  hooks/        # загрузка и подготовка данных
  layout/       # алгоритм размещения зданий и районов
  parser/       # схема данных и парсинг структуры файлов
  types/        # типы сцены
```

## Где что находится

- `src/layout/layoutEngine.ts` — основная логика координат, районов и зданий
- `src/parser/buildTree.ts` — сборка иерархического дерева из входных файлов
- `src/parser/localDirectory.ts` — парсинг локально выбранной директории
- `src/components/City.tsx` — сборка всей 3D-сцены
- `src/components/Building.tsx` — instanced buildings и интерактив
- `src/App.tsx` — панель управления, фильтры, tooltip, выбор папки

## Формат входных данных

Проект умеет работать с такой структурой:

```json
{
  "root": "repo-name",
  "generatedAt": "2026-03-27T00:00:00.000Z",
  "files": [
    {
      "path": "src/layout/layoutEngine.ts",
      "size": 1450,
      "linesOfCode": 220,
      "imports": ["src/parser/buildTree.ts"],
      "extension": ".ts",
      "author": "Alice",
      "lastCommitAt": "2026-03-25T10:20:00Z"
    }
  ]
}
```

## Ограничения текущего прототипа

- при загрузке локальной папки git-автор и commit history недоступны напрямую из браузера
- активность локальных файлов вычисляется по `lastModified`
- bundle сейчас тяжелый из-за Three.js/R3F, но проект собирается и работает

## Сборка

Проверка production-сборки:

```bash
npm run build
```

## Лицензия

MIT
