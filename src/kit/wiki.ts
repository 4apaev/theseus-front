import { html, type TemplateResult } from 'lit'
import { AppElement } from '../components/element.ts'
import { type Entry, type Link, type Page, href } from '../wiki/index.ts'

/**
 * the wiki: the tabs, the list of the tab by group, and the page of the
 * picked line beside it. the rules tab shows its text instead. every
 * line and link is an address, `#wiki/goods/water`: the place reads it.
 */
export class KitWiki extends AppElement {
    static properties = { tabs: { attribute: false }, tab: {}, pick: {}, entries: { attribute: false }, page: { attribute: false }, text: { attribute: false }}
    declare tabs?: string[]
    declare tab?: string
    declare pick?: string
    declare entries?: Entry[]
    declare page?: Page
    declare text?: TemplateResult[]

    override render() {
        return html`
            <nav>${ (this.tabs ?? []).map(t => html`<a href=${ href(t) } ?data-on=${ t === this.tab }>${ t }</a>`) }</nav>
            ${ this.text ? html`<article data-text>${ this.text }</article>` : this.list() }
            ${ this.page && !this.text ? this.sheet(this.page) : '' }`
    }

    override updated() {
        this.querySelector('ol a[data-on]')?.scrollIntoView({ block: 'nearest' })
    }

    // the lines of the tab, under the heading of their group
    private list() {
        const all = this.entries ?? [], groups = [ ...new Set(all.map(e => e.group)) ]
        return html`<ol>${ groups.map(g => html`
            <li><b>${ g }</b><ol>${ all.filter(e => e.group === g).map(e => html`
                <li><a href=${ href(this.tab ?? '', e.id) } ?data-on=${ e.id === this.pick }>${ icon(e.icon) }<b>${ e.name }</b> <small>${ e.sub }</small></a></li>`) }
            </ol></li>`) }
        </ol>`
    }

    // a page: its name, a few lines, its facts, its links by heading
    private sheet(p: Page) {
        return html`
            <article>
                <header><h2>${ p.name }</h2><small>${ p.sub }</small></header>
                ${ p.text ? html`<p>${ p.text }</p>` : '' }
                <dl>${ p.facts.map(([ k, v ]) => html`<dt>${ k }</dt><dd>${ v }</dd>`) }</dl>
                ${ p.links.filter(([ , ls ]) => ls.length).map(([ h, ls ]) => html`<h6>${ h }</h6><ul>${ ls.map(link) }</ul>`) }
            </article>`
    }
}
customElements.define('kit-wiki', KitWiki)

const icon = (src?: string) => src ? html`<img src=${ src } alt="">` : ''
const link = (l: Link) => html`<li><a href=${ l.href }>${ icon(l.icon) }${ l.name }</a></li>`
