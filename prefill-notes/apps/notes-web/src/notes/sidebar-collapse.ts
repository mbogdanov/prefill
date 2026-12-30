/** True while at least one notebook in the sidebar is expanded. */
export function hasExpandedFolders(open: ReadonlySet<string>): boolean {
  return open.size > 0;
}

/** Collapse every expanded notebook, nested ones included, without changing the input set. */
export function collapseAllFolders(_open: ReadonlySet<string>): Set<string> {
  return new Set();
}
