import type { Session } from '../core/session.ts'
import type { Station } from '../core/transport/types.ts'
import { credits } from '../core/util.ts'
import { iconOf } from '../content/places.ts'
import { type Shelf, href } from './index.ts'

// a few words on each kind of good
const TEXT: Record<string, string> = {
    food    : 'every station eats. food sells everywhere, but it sells cheap: a full hold of it pays the trip, not much more.',
    consumer: 'the small things people buy: clothes, gadgets, toys. cheap to make, and wanted far from where they are made.',
    metal   : 'ore from the mines, and the metals made from it. heavy work, steady prices: the yards and the hubs always want more.',
    chemical: 'gases and reagents for the labs and the plants. some need a tank to travel.',
    luxury  : 'spice, liquor and old things from far away. few stations want them, and those pay well.',
    tech    : 'chips and machines from the labs. light, dear, and wanted at every yard.',
}

/** the goods a station trades: what it makes, or what it wants. */
export const tradedAt = (s: Session, gid: string, side: 'produces' | 'consumes') =>
    (s.universe?.stations ?? []).filter((st: Station) => st[ side ][ gid ]).map(st => ({ href: href('stations', st.stid), name: st.name }))

/** the goods on the market: by kind, a page each with where it is made and where it is wanted. */
export const goods: Shelf = {
    entries: s => Object.entries(s.universe?.goods ?? {}).filter(([ , g ]) => g.kind === 'commodity')
        .map(([ id, g ]) => ({ id, name: g.name, sub: credits(g.price_base, 0), icon: iconOf(id), group: g.category ?? 'goods' })),

    page(s, id) {
        const g = s.universe?.goods[ id ]
        if (g?.kind !== 'commodity') return
        return {
            name : g.name,
            sub  : g.category ?? 'goods',
            text : TEXT[ g.category ?? '' ] ?? '',
            facts: [[ 'base price', credits(g.price_base, 0) ], [ 'volume', `${ g.volume } a unit` ], [ 'form', g.form ?? 'dry' ]],
            links: [[ 'made at', tradedAt(s, id, 'produces') ], [ 'wanted at', tradedAt(s, id, 'consumes') ]],
            look : { picture: iconOf(id) },
        }
    },
}
