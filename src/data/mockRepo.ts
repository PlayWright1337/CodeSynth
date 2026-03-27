import type { RepositoryInput } from "../parser/schema";

const AUTHORS = ["Alice", "Boris", "Clara", "Dmitry", "Elena", "Farid"];

const createDate = (offsetDays: number) => {
  const base = new Date("2026-03-27T00:00:00.000Z");
  base.setUTCDate(base.getUTCDate() - offsetDays);
  return base.toISOString();
};

export const mockRepository: RepositoryInput = {
  root: "code-scape",
  generatedAt: new Date("2026-03-27T00:00:00.000Z").toISOString(),
  files: Array.from({ length: 50 }, (_, index) => {
    const modules = [
      "src/app",
      "src/parser",
      "src/layout",
      "src/components",
      "src/hooks",
      "src/shaders",
      "docs",
      "scripts",
    ];
    const extensions = [".ts", ".tsx", ".rs", ".js", ".md", ".json", ".css"];
    const extension = extensions[index % extensions.length];
    const filename = `module-${index + 1}${extension}`;
    const path = `${modulePath(index, modules)}/${filename}`;

    const imports = Array.from({ length: (index % 4) + 1 }, (_, importIndex) => {
      const targetIndex = (index + importIndex + 3) % 50;
      const targetExtension = extensions[targetIndex % extensions.length];
      return `${modulePath(targetIndex, modules)}/module-${targetIndex + 1}${targetExtension}`;
    }).filter((target) => target !== path);

    return {
      path,
      size: 280 + index * 37,
      linesOfCode: 40 + ((index * 17) % 420),
      imports,
      extension,
      author: AUTHORS[index % AUTHORS.length],
      lastCommitAt: createDate((index * 3) % 90),
    };
  }),
};

function modulePath(index: number, modules: string[]) {
  return modules[index % modules.length];
}
