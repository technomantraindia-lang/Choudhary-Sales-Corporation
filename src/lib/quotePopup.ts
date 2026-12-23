export const QUOTE_EVENT = 'csc:quote'

/**
 * Opens the "Get a quote" popup. It grows out of `from` and gives the keyboard focus back to `back` when it closes.
 */
export function openQuote(from: HTMLElement, back: HTMLElement | null = from) {
  window.dispatchEvent(new CustomEvent(QUOTE_EVENT, { detail: { rect: from.getBoundingClientRect(), back } }))
}
export type QuoteEvent = CustomEvent<{ rect: DOMRect; back: HTMLElement | null }>
