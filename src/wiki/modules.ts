import { type Session, goodName } from '../core/session.ts'
import type { Bonus, Design } from '../core/transport/types.ts'
import { credits } from '../core/util.ts'
import { fleet } from '../content/fleet.ts'
import { iconOf } from '../content/places.ts'
import { type Shelf, href } from './index.ts'

// sam's module model for each family
const MODEL: Record<string, string> = { power: 'reactor', cruise: 'cruise-drive', maneuver: 'maneuver', cargo: 'cargo-pod', utility: 'antenna' }

// a few words on each family
const TEXT: Record<string, string> = {
    power   : 'the reactor feeds every other module. a module that draws more than the reactor gives does not run.',
    cruise  : 'the cruise drive sets the top speed between the stars. near light, the trip is short for the crew and long for the galaxy.',
    maneuver: 'the maneuver drive sets the push: how fast the ship gets to speed, and how fast it stops.',
    cargo   : 'the hold. a bigger module carries more units of goods.',
    utility : 'a slot for tools: the ansible sends letters across space.',
}

// a bonus as a player reads it: `velocity +8%`, `power +5`
const bonus = (b: Bonus) => `${ b.stat } +${ b.kind === 'percent' ? `${ Math.round(b.value * 100) }%` : b.value }`

// the hull slots a module fits, by its family and its mount
const slots = (s: Session, d: Design) => Object.values(s.universe?.hulls ?? {}).flatMap(h => h.slots
    .filter(x => x.family === d.family && x.size === d.mount)
    .map(x => ({ href: href('fleet', fleet.player.replace('toy/', '')), name: `${ h.id } · ${ x.id }` })))

/** the modules: by family, a page each with its numbers, its slots and where it is sold. */
export const modules: Shelf = {
    entries: s => Object.entries(s.universe?.modules ?? {}).map(([ id, d ]) => ({
        id, name: goodName(s, id), sub: credits(s.universe?.goods[ id ]?.price_base ?? 0, 0), icon: iconOf(id, 'module'), group: d.family,
    })),

    page(s, id) {
        const d = s.universe?.modules[ id ]
        if (!d) return
        return {
            name : goodName(s, id),
            sub  : `${ d.family } · ${ d.mount }`,
            text : TEXT[ d.family ] ?? '',
            facts: [
                [ 'price', credits(s.universe?.goods[ id ]?.price_base ?? 0, 0) ],
                [ 'draws', `${ d.power } power` ],
                ...d.effects.map(b => [ 'adds', bonus(b) ]),
                ...d.provides.map(r => [ 'gives', `${ r.rate } rank ${ r.rank }` ]),
                ...d.requires.map(r => [ 'needs', `${ r.rate } rank ${ r.rank }` ]),
            ] as [ string, string ][],
            links: [
                [ 'fits', slots(s, d) ],
                [ 'sold at', (s.universe?.stations ?? []).filter(st => st.stocks?.includes(id)).map(st => ({ href: href('stations', st.stid), name: st.name })) ],
            ],
            look : { model: `toy/modules/${ MODEL[ d.family ] ?? 'cargo-pod' }` },
        }
    },
}
