import type { Session } from '../core/session.ts'
import type { Skin } from '../content/skins.ts'

/** a line in a shelf's list: its name, a word under it, its icon, the group it sits in. */
export interface Entry { id: string, name: string, sub: string, icon?: string, group: string }

/** a link to another page of the wiki. */
export interface Link { href: string, name: string, icon?: string }

/** what the stage shows for a page: a model by its path and its skin, a ship, or a picture. */
export interface Look { model?: string, skin?: Skin, ship?: string, picture?: string }

/** a page: its name, a word under it, a few lines, its facts, its links by heading, its look. */
export interface Page {
    name : string
    sub  : string
    text : string
    facts: [ string, string ][]
    links: [ string, Link[] ][]
    look : Look
}

/** a tab of the wiki: its list, and a page for an id of the list. */
export interface Shelf {
    entries(s: Session): Entry[]
    page(s: Session, id: string): Page | undefined
}

/** the address of a page: `#wiki/goods/water`. */
export const href = (tab: string, id = '') => `#wiki/${ tab }${ id && `/${ id }` }`

/** the tab and the id from the address; no tab is the rules. */
export function route(hash: string) {
    const [ , tab = 'rules', id = '' ] = hash.slice(1).split('/')
    return { tab, id: decodeURIComponent(id) }
}
