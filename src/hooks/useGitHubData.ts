import { useMemo, useState } from "react";
import { mockRepository } from "../data/mockRepo";
import { buildRepositoryTree } from "../parser/buildTree";
import { parseDirectoryFiles } from "../parser/localDirectory";
import type { RepositoryInput } from "../parser/schema";

export const useGitHubData = () => {
  const [repository, setRepository] = useState<RepositoryInput>(mockRepository);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tree = useMemo(() => buildRepositoryTree(repository), [repository]);

  const loadDirectory = async (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const parsed = await parseDirectoryFiles(files);
      setRepository(parsed);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to parse selected directory",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return {
    repository,
    tree,
    isLoading,
    error,
    loadDirectory,
  };
};
