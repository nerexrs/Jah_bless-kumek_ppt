import { BackgroundScene } from './BackgroundScene.js'
import { WaterScene } from './WaterScene.js'
import { ParticlesScene } from './ParticlesScene.js'
import { KumekScene } from './KumekScene.js'
import { CoinScene } from './CoinScene.js'
import { FogScene } from './FogScene.js'

export class RendererScene {
  constructor(getState) {
    this.getState = getState
    this.api = {} // reserved

    this.background = new BackgroundScene({ getState: this.getState, api: this.api })
    this.water = new WaterScene({ getState: this.getState, api: this.api })
    this.particles = new ParticlesScene({ getState: this.getState, api: this.api })
    this.kumek = new KumekScene({ getState: this.getState, api: this.api })
    this.coin = new CoinScene({ getState: this.getState, api: this.api })
    this.fog = new FogScene({ getState: this.getState, api: this.api })
  }

  draw(t, ctx) {
    // Order (spec)
    this.background.draw(t, ctx)
    this.water.draw(t, ctx)
    this.particles.draw(t, ctx)
    this.kumek.draw(t, ctx)
    this.coin.draw(t, ctx)
    this.fog.draw(t, ctx)
  }
}

