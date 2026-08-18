/** Completed-run inventory shared by the launcher card and the project RUNS badge. */
export interface ProjectIndexRun {
  manifest: {
    engineVersion: string;
    selection: { blueprint?: string };
  };
}

/**
 * Count every completed run the project can list.
 *
 * Current-engine and Blueprint compatibility still choose default Factory
 * evidence. They must not silently replace this inventory on the launcher.
 */
export function projectIndexRunCount(completedRuns: ReadonlyArray<ProjectIndexRun>): number {
  return completedRuns.length;
}
