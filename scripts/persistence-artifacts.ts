/** Render complete persistence documentation artifacts without Git or file mutation. */

/** One repository-relative generated file and its complete UTF-8 content. */
export interface PersistenceArtifact {
  readonly path: string
  readonly content: string
}

/**
 * Wrap one English document as its single generated artifact.
 * @param source - repository-relative English document path.
 * @param markdown - complete authored or generated English Markdown.
 * @returns the document artifact, without writing files.
 */
export function renderPersistenceDocument(source: string, markdown: string): PersistenceArtifact {
  return { path: source, content: markdown }
}
