import * as T from 'three'
import type { Session } from '../core/session.ts'
import type { Kit } from '../kit/index.ts'
import { model } from '../world/loader.ts'
import { Ship } from '../world/ship.ts'
import type { Stage } from '../world/stage.ts'
import { picture, toy, wear } from '../world/toy.ts'
import { type Look, type Shelf, route } from '../wiki/index.ts'
import { fleet } from '../wiki/fleet.ts'
import { goods } from '../wiki/goods.ts'
import { modules } from '../wiki/modules.ts'
import { rules } from '../wiki/rules.ts'
import { stars } from '../wiki/stars.ts'
import { stations } from '../wiki/stations.ts'
import type { Place } from './router.ts'

const SHELVES: Record<string, Shelf> = { goods, stations, fleet, modules, stars }

// a page's thing on the stage, this many metres across; the view frames a bit more round it
const SIZE = 10
const VIEW = 16

/**
 * the wiki: the game's reference, a tab per kind of thing. the address
 * names the tab and the page, `#wiki/goods/water`; no page is the tab's
 * first. the page's thing turns slowly on the stage: a model, a ship or
 * a picture. the player drags and zooms it.
 */
export class Wiki implements Place {
    private readonly stage: Stage
    private readonly kit: Kit
    private readonly turning = new T.Group
    private untick?: () => void
    private shown = ''
    private token = 0

    constructor(stage: Stage, kit: Kit) {
        this.stage = stage
        this.kit   = kit
    }

    enter(s: Session) {
        this.kit.wiki.hidden = false
        this.stage.scene.add(this.turning)
        this.untick = this.stage.tick(t => this.turning.rotation.y = t * .2)
        this.sync(s)
    }

    sync(s: Session) {
        const { tab, id } = route(location.hash), shelf = SHELVES[ tab ], entries = shelf?.entries(s) ?? []
        const pick = id || entries[ 0 ]?.id || '', page = shelf?.page(s, pick)
        Object.assign(this.kit.wiki, { tabs: [ 'rules', ...Object.keys(SHELVES) ], tab, pick, entries, page, text: tab === 'rules' ? rules() : void 0 })
        if (`${ tab } ${ pick }` === this.shown) return
        this.shown = `${ tab } ${ pick }`
        void this.show(page?.look)
    }

    leave() {
        this.untick?.()
        this.untick = void 0
        this.token++
        this.clear()
        this.turning.removeFromParent()
        this.shown = ''
        this.kit.wiki.hidden = true
    }

    // the page's thing, once it loads; a later page wins over an earlier one still loading
    private async show(look?: Look) {
        const token = ++this.token
        this.clear()
        const thing = look && await make(look).catch(() => void 0)
        if (!thing || token !== this.token) return
        this.turning.add(centred(thing))
        this.stage.view(new T.Vector3, VIEW)
    }

    // a sprite's material is its own; the models and pictures stay in their caches
    private clear() {
        this.turning.traverse(o => o instanceof T.Sprite && o.material.dispose())
        this.turning.clear()
    }
}

// a ship with its skin, a model in the toy look, or a picture on a sprite
async function make(look: Look): Promise<T.Object3D | undefined> {
    if (look.ship) {
        const ship = new Ship(look.ship, SIZE)
        await ship.ready
        return ship.group
    }
    if (look.model) {
        const m = await model(look.model, toy)
        if (look.skin) wear(m, look.skin)
        return m
    }
    if (look.picture) return new T.Sprite(new T.SpriteMaterial({ map: picture(look.picture), transparent: true }))
}

// the thing scaled to SIZE across, its middle on the origin
function centred(thing: T.Object3D) {
    const box = (new T.Box3).setFromObject(thing), size = box.getSize(new T.Vector3), k = SIZE / (Math.max(size.x, size.y, size.z) || 1)
    const out = new T.Group
    thing.position.sub(box.getCenter(new T.Vector3))
    out.add(thing)
    out.scale.setScalar(k)
    return out
}
