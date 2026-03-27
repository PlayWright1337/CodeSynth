import { useEffect, useMemo, useRef, useState } from "react";
import { City } from "./components/City";
import { useGitHubData } from "./hooks/useGitHubData";
import type { BuildingLayout } from "./types/scene";
import "./styles.css";

interface TooltipState {
  building: BuildingLayout;
  x: number;
  y: number;
}

const ALL_EXTENSIONS = [".rs", ".js", ".ts", ".tsx", ".md", ".json", ".css"];

function App() {
  const { tree, repository, error, isLoading, loadDirectory } = useGitHubData();
  const directoryInputRef = useRef<HTMLInputElement>(null);
  const [hiddenExtensions, setHiddenExtensions] = useState<Set<string>>(
    new Set(),
  );
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingLayout | null>(
    null,
  );
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const hidden = useMemo(() => new Set(hiddenExtensions), [hiddenExtensions]);

  useEffect(() => {
    const input = directoryInputRef.current;
    if (!input) {
      return;
    }

    input.setAttribute("webkitdirectory", "");
    input.setAttribute("directory", "");
  }, []);

  const toggleExtension = (extension: string) => {
    setHiddenExtensions((current) => {
      const next = new Set(current);
      if (next.has(extension)) {
        next.delete(extension);
      } else {
        next.add(extension);
      }
      return next;
    });
  };

  const openDirectoryPicker = () => {
    directoryInputRef.current?.click();
  };

  if (isLoading) {
    return <div className="shell">Loading repository city...</div>;
  }

  if (error) {
    return <div className="shell">Failed to load data: {error}</div>;
  }

  return (
    <div className="shell">
      <aside className="panel">
        <div>
          <p className="eyebrow">Code-Scape</p>
          <h1>3D city of the repository</h1>
          <p className="lead">
            Files become buildings, folders become districts, imports become
            illuminated routes.
          </p>
        </div>

        <section className="card">
          <h2>Folder source</h2>
          <p className="muted">
            Choose a local project folder and the city will rebuild from its
            real file tree.
          </p>
          <div className="actions">
            <button className="primaryButton" onClick={openDirectoryPicker} type="button">
              Select folder
            </button>
          </div>
          <input
            ref={directoryInputRef}
            className="hiddenInput"
            type="file"
            multiple
            onChange={(event) => {
              void loadDirectory(event.target.files);
              event.target.value = "";
            }}
          />
        </section>

        <section className="card">
          <h2>Input schema</h2>
          <pre>{`{
  "root": "string",
  "generatedAt": "ISO date",
  "files": [{
    "path": "src/parser/buildTree.ts",
    "size": 1450,
    "linesOfCode": 220,
    "imports": ["src/layout/layoutEngine.ts"],
    "extension": ".ts",
    "author": "Alice",
    "lastCommitAt": "2026-03-25T10:20:00Z"
  }]
}`}</pre>
        </section>

        <section className="card">
          <h2>Filters</h2>
          <div className="chips">
            {ALL_EXTENSIONS.map((extension) => {
              const active = !hidden.has(extension);
              return (
                <button
                  key={extension}
                  className={active ? "chip active" : "chip"}
                  onClick={() => toggleExtension(extension)}
                  type="button"
                >
                  {active ? `Dim ${extension}` : `Undim ${extension}`}
                </button>
              );
            })}
          </div>
        </section>

        <section className="card">
          <h2>Selection</h2>
          {selectedBuilding ? (
            <dl className="meta">
              <div>
                <dt>File</dt>
                <dd>{selectedBuilding.path}</dd>
              </div>
              <div>
                <dt>LoC</dt>
                <dd>{selectedBuilding.linesOfCode}</dd>
              </div>
              <div>
                <dt>Author</dt>
                <dd>{selectedBuilding.author}</dd>
              </div>
              <div>
                <dt>Imports</dt>
                <dd>{selectedBuilding.importCount}</dd>
              </div>
            </dl>
          ) : (
            <p className="muted">
              Click any building to trigger the fly-over camera.
            </p>
          )}
        </section>

        <section className="card">
          <h2>Repository</h2>
          <p className="muted">
            Root: <strong>{repository.root}</strong>
          </p>
          <p className="muted">
            {repository.files.length} files rendered in the scene.
          </p>
        </section>
      </aside>

      <main className="viewport">
        <City
          tree={tree}
          hiddenExtensions={hidden}
          selectedId={selectedBuilding?.id ?? null}
          onSelect={setSelectedBuilding}
          onHover={(building, point) => {
            if (!building || !point) {
              setTooltip(null);
              return;
            }

            setTooltip({ building, x: point.x, y: point.y });
          }}
        />
      </main>

      {tooltip ? (
        <div className="tooltip" style={{ left: tooltip.x + 18, top: tooltip.y + 18 }}>
          <strong>{tooltip.building.name}</strong>
          <span>{tooltip.building.linesOfCode} LoC</span>
          <span>{tooltip.building.author}</span>
        </div>
      ) : null}
    </div>
  );
}

export default App;
