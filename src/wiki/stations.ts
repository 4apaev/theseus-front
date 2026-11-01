import { orbitRadius } from '../core/chart.ts'
import { goodName, systemName } from '../core/session.ts'
import { iconOf } from '../content/places.ts'
import { kitOf, skinOf, toyStationOf, worldOf } from '../content/stations.ts'
import { type Shelf, href } from './index.ts'

// a few words on each kind of station
const TEXT: Record<string, string> = {
    outpost: 'the first station of a system: a market, a dock, a bar. most pilots start here.',
    yards  : 'ship yards build and fit ships. they eat metal and chips, and sell modules.',
    hub    : 'a busy market at a crossing of routes. it buys a bit of everything.',
    lab    : 'domes and antennas: the labs make chips and reagents, and want food and water.',
    gate   : 'the gate of a system, where the long routes to other stars begin.',
    dock   : 'a dock and its yard, far out. ships come here to load and to rest.',
    gas    : 'a skimmer on a tether, deep in a gas giant: it sells hydrogen.',
    mine   : 'drills on a rock. the mine sells ore and metal, and wants food, water and tools.',
    relay  : 'a forest of dishes. relays carry the ansible traffic between the stars.',
}

/** the stations, by system: a page each with its trade, its modules and its routes. */
export const stations: Shelf = {
    entries: s => (s.universe?.stations ?? []).map(st => ({ id: st.stid, name: st.name, sub: kitOf(st.stid), icon: worldOf(st.stid), group: systemName(s, st.system) })),

    page(s, id) {
        const u = s.universe, st = u?.stations.find(x => x.stid === id)
        if (!u || !st) return
        const good = (gid: string) => ({ href: href(u.goods[ gid ]?.kind === 'module' ? 'modules' : 'goods', gid), name: goodName(s, gid), icon: iconOf(gid, u.goods[ gid ]?.kind) })
        return {
            name : st.name,
            sub  : `${ kitOf(id) } · ${ systemName(s, st.system) }`,
            text : TEXT[ kitOf(id) ] ?? '',
            facts: [[ 'system', systemName(s, st.system) ], [ 'orbit', `${ orbitRadius(u, id) } au` ]],
            links: [
                [ 'star', [{ href: href('stars', st.system), name: systemName(s, st.system) }]],
                [ 'makes', Object.keys(st.produces).map(good) ],
                [ 'wants', Object.keys(st.consumes).map(good) ],
                [ 'sells modules', (st.stocks ?? []).map(good) ],
                [ 'routes to', u.routes.filter(r => r.from === id).map(r => ({ href: href('stations', r.to), name: u.stations.find(x => x.stid === r.to)?.name ?? r.to })) ],
            ],
            look : { model: toyStationOf(id), skin: skinOf(id) },
        }
    },
}
