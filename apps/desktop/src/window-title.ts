/** Native window titles for Web documents built with another distribution's product title. */

/** Separator between the session and product parts of a Web document title (ui-layout DocumentTitle). */
const TITLE_SEPARATOR = ' — '

/**
 * Keep the document's session title and replace its product part with the Desktop product name.
 * @param documentTitle - Title assigned by the Web client: `<session> — <product>` or `<product>`.
 * @param product - Localized Desktop product name.
 * @returns the native window title.
 */
export function desktopWindowTitle(documentTitle: string, product: string): string {
  const separator = documentTitle.lastIndexOf(TITLE_SEPARATOR)
  return separator < 0 ? product : `${documentTitle.slice(0, separator)}${TITLE_SEPARATOR}${product}`
}
