import { systemName } from '../core/session.ts'
import { art } from '../content/places.ts'
import { type Shelf, href } from './index.ts'
import STARS from './stars.json' with { type: 'json' }

/*
    the stars of our systems, made once from the hyg catalogue
    (`data/hygdata_v42.csv`): the class, the distance from sol in light
    years, the absolute magnitude, the luminosity in suns, the surface
    temperature from the colour index. hyg has no mass: the mass is the
    published one, rounded.
*/
interface Star { sysid: string, name: string, spect: string, ly: number, absmag: number, lum: number, temp: number, mass: number }

// the frame for a class: sam's 4 star colours
const FRAME: Record<string, string> = { O: 'blue', B: 'blue', A: 'blue', F: 'yellow', G: 'yellow', K: 'orange', M: 'red' }

// a few words on each class
const TEXT: Record<string, string> = {
    A: 'a hot white star, much brighter than the sun. it burns fast: a few hundred million years.',
    F: 'a white-yellow star, a bit bigger and hotter than the sun.',
    G: 'a yellow dwarf, like the sun. it shines steady for about ten billion years.',
    K: 'an orange dwarf: smaller and cooler than the sun, and it lives longer.',
    M: 'a red dwarf: small, cool and dim. most stars are red dwarfs, and they live for trillions of years.',
}

// the classes, hot to cool
const ORDER = 'OBAFGKM'

// a star's class letter: `sdM4` is a subdwarf of class M
const classOf = (spect: string) => spect.replace(/^(sd|d)/, '')[ 0 ]

const frame = (spect: string) => art(`toy/sky/star-${ FRAME[ classOf(spect) ] ?? 'yellow' }.webp`)

/** the stars, by class: a page each with its numbers and its stations. */
export const stars: Shelf = {
    entries: () => (STARS as Star[]).toSorted((a, b) => ORDER.indexOf(classOf(a.spect)) - ORDER.indexOf(classOf(b.spect))).map(x => ({ id: x.sysid, name: x.name.toLowerCase(), sub: x.spect, icon: frame(x.spect), group: `class ${ classOf(x.spect) }` })),

    page(s, id) {
        const x = (STARS as Star[]).find(y => y.sysid === id)
        if (!x) return
        return {
            name : x.name.toLowerCase(),
            sub  : `${ x.spect } · ${ systemName(s, id).toLowerCase() }`,
            text : TEXT[ classOf(x.spect) ] ?? '',
            facts: [
                [ 'class', x.spect ],
                [ 'from sol', `${ x.ly } ly` ],
                [ 'temperature', `${ x.temp.toLocaleString() } kelvin` ],
                [ 'luminosity', `${ x.lum } suns` ],
                [ 'mass, about', `${ x.mass } suns` ],
                [ 'magnitude', `${ x.absmag } absolute` ],
            ],
            links: [[ 'stations', (s.universe?.stations ?? []).filter(st => st.system === id).map(st => ({ href: href('stations', st.stid), name: st.name })) ]],
            look : { picture: frame(x.spect) },
        }
    },
}
