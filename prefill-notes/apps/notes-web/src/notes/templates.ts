import type { Entry, NoteTemplate, Page } from "./types";

export const DEFAULT_TEMPLATE_NAME = "Untitled template";

/** Trim and collapse whitespace in a template name, with a stable fallback for blank input. */
export function normalizeTemplateName(raw: string): string {
  const name = raw.replace(/\s+/g, " ").trim();
  return name || DEFAULT_TEMPLATE_NAME;
}

/** Only text notes with content can become a template; drawings and PDFs cannot. */
export function canSaveAsTemplate(page: Pick<Page, "kind" | "body">): boolean {
  return !page.kind && page.body.trim().length > 0;
}

/** Build an independent template record from a text note's title and body. */
export function templateFromPage(page: Pick<Page, "title" | "body">, created = Date.now()): NoteTemplate {
  return { type: "template", name: normalizeTemplateName(page.title), body: page.body, created };
}

/** A fresh page's title and body from a template; strings are copied so edits never touch the template. */
export function pageFromTemplate(template: Pick<NoteTemplate, "name" | "body">): { title: string; body: string } {
  return { title: template.name, body: template.body };
}

/** User templates sorted by name, then by creation time. */
export function sortTemplates<T extends Entry<NoteTemplate>>(templates: readonly T[]): T[] {
  return [...templates].sort((a, b) => a.data.name.localeCompare(b.data.name) || a.data.created - b.data.created);
}
