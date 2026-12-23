// Tiny helpers that build Payload (Lexical) rich text from plain pieces. Used by the seed script.
type Node = Record<string, unknown>

const text = (t: string, format = 0): Node => ({ type: 'text', version: 1, text: t, format, detail: 0, mode: 'normal', style: '' })
const base = { direction: 'ltr', format: '', indent: 0, version: 1 }

export const p = (t: string): Node => ({ type: 'paragraph', ...base, textFormat: 0, children: [text(t)] })
export const h = (tag: 'h2' | 'h3', t: string): Node => ({ type: 'heading', tag, ...base, children: [text(t)] })
export const ul = (items: string[]): Node => ({
  type: 'list',
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  ...base,
  children: items.map((t, i) => ({ type: 'listitem', value: i + 1, ...base, children: [text(t)] })),
})

export const doc = (...children: Node[]) => ({
  root: { type: 'root', ...base, children },
})
