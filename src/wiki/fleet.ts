import type { Session } from '../core/session.ts'
import type { Slot } from '../core/transport/types.ts'
import { fmtVel } from '../core/util.ts'
import { HULLS, fleet as ships } from '../content/fleet.ts'
import { iconOf } from '../content/places.ts'
import { type Page, type Shelf, href } from './index.ts'

// the hull every player flies; the universe knows its numbers
const STARTER = 'starter'

// a hull's id in the wiki: its model's name, `ship-courier`; its name: `courier`
const idOf   = (model: string) => model.replace('toy/', '')
const nameOf = (model: string) => idOf(model).replace('ship-', '').replace(/-/g, ' ')

/** the modules that fit a slot: its family, its size. */
export const fitting = (s: Session, slot: Slot) => Object.entries(s.universe?.modules ?? {})
    .filter(([ , d ]) => d.family === slot.family && d.mount === slot.size)
    .map(([ gid ]) => ({ href: href('modules', gid), name: s.universe?.goods[ gid ]?.name ?? gid, icon: iconOf(gid, 'module') }))

/** the ships: ours, with its numbers and slots; the hulls other pilots fly, with their length. */
export const fleet: Shelf = {
    entries: () => Object.entries(HULLS).map(([ model, metres ]) => ({
        id   : idOf(model),
        name : model === ships.player ? STARTER : nameOf(model),
        sub  : `${ metres } m`,
        group: model === ships.player ? 'yours' : 'other pilots',
    })),

    page(s, id) {
        const model = `toy/${ id }`, metres = HULLS[ model ]
        if (!metres) return
        return model === ships.player
            ? starter(s, model, metres)
            : {
                name : nameOf(model),
                sub  : 'a hull other pilots fly',
                text : 'other pilots fly it. a player can not buy it yet: the hull catalogue comes later.',
                facts: [[ 'length', `${ metres } m` ]],
                links: [],
                look : { ship: model },
            }
    },
}

// our hull: its numbers, and the modules each slot takes
function starter(s: Session, model: string, metres: number): Page {
    const h = s.universe?.hulls[ STARTER ]
    return {
        name : STARTER,
        sub  : 'the hull every pilot starts with',
        text : 'a small hauler with a slot for each kind of module. fit it at a yard: a better drive, a bigger hold, an ansible.',
        facts: [
            [ 'length', `${ metres } m` ],
            [ 'power', String(h?.power_base ?? '—') ],
            [ 'hold', `${ h?.capacity_base ?? '—' } units` ],
            [ 'speed', `${ fmtVel(h?.velocity_base ?? 0) } c` ],
        ],
        links: (h?.slots ?? []).map(slot => [ `${ slot.family } slot · ${ slot.size }`, fitting(s, slot) ]),
        look : { ship: model },
    }
}
