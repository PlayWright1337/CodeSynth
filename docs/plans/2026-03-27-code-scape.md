# Code-Scape Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a React + Three.js prototype that turns repository structure into an interactive 3D city.

**Architecture:** The app uses a typed parser pipeline to normalize repository input into a tree with metrics, then feeds a pure TypeScript layout engine that calculates district rectangles and building coordinates. The React Three Fiber scene renders districts, buildings, dependency links, tooltips, camera motion, filters, and a shader-driven ground plane.

**Tech Stack:** React 19, TypeScript, Vite, Three.js, React Three Fiber, Drei, GSAP

---

### Task 1: Project bootstrap

**Files:**
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `eslint.config.js`
- Modify: `package.json`

**Step 1:** Add Vite, TypeScript, and scripts.

**Step 2:** Add build and lint configuration.

**Step 3:** Verify the project resolves React and browser types.

### Task 2: Data contracts and parser

**Files:**
- Create: `src/parser/schema.ts`
- Create: `src/parser/buildTree.ts`
- Create: `src/types/scene.ts`
- Create: `src/data/mockRepo.ts`

**Step 1:** Define the input JSON schema and parsed tree nodes.

**Step 2:** Implement path-based tree building and metrics aggregation.

**Step 3:** Generate a realistic mock repository with files, folders, and imports.

### Task 3: Layout engine

**Files:**
- Create: `src/layout/layoutEngine.ts`

**Step 1:** Implement a squarified treemap routine for district rectangles.

**Step 2:** Elevate folders by depth and place buildings inside padded zones.

**Step 3:** Emit instancing-ready building transforms and dependency edges.

### Task 4: 3D scene and UI

**Files:**
- Create: `src/components/City.tsx`
- Create: `src/components/District.tsx`
- Create: `src/components/Building.tsx`
- Create: `src/components/ConnectionLines.tsx`
- Create: `src/components/GroundGrid.tsx`
- Create: `src/hooks/useGitHubData.ts`
- Create: `src/App.tsx`
- Create: `src/main.tsx`
- Create: `src/styles.css`

**Step 1:** Build the Canvas scene with lights and camera controls.

**Step 2:** Render districts, instanced buildings, and dependency lines.

**Step 3:** Add tooltip, filter panel, and fly-to camera focus.

### Task 5: Verification

**Files:**
- Modify as needed based on build feedback

**Step 1:** Run `npm run build`.

**Step 2:** Fix type or bundling errors.

**Step 3:** Confirm the prototype builds successfully.
