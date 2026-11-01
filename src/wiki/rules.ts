import { html } from 'lit'
import text from './rules.md?raw'

/** the rules page: its markdown as html. */
export const rules = () => md(text)

/**
 * a little markdown: headings, lists and paragraphs, a blank line between
 * blocks; **bold** and *italic* inside them. the text is ours: no links,
 * no html.
 */
export function md(src: string) {
    return src.trim().split(/\n{2,}/).map(block => {
        const head = block.match(/^(#{1,3}) (.*)/)
        if (head) return head[ 1 ].length === 1 ? html`<h2>${ inline(head[ 2 ]) }</h2>` : head[ 1 ].length === 2 ? html`<h3>${ inline(head[ 2 ]) }</h3>` : html`<h4>${ inline(head[ 2 ]) }</h4>`
        if (block.startsWith('- ')) return html`<ul>${ block.split(/\n- /).map(l => html`<li>${ inline(l.replace(/^- /, '')) }</li>`) }</ul>`
        return html`<p>${ inline(block.replace(/\n/g, ' ')) }</p>`
    })
}

// **bold** and *italic*: the odd parts of a split
function inline(line: string) {
    return line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map(part =>
        part.startsWith('**') ? html`<b>${ part.slice(2, -2) }</b>` : part.startsWith('*') && part.length > 1 ? html`<i>${ part.slice(1, -1) }</i>` : part)
}
