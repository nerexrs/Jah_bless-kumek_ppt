export class SceneBase {
  constructor({ getState, api }) {
    this.getState = getState;
    this.api = api;
  }
  // eslint-disable-next-line class-methods-use-this
  update(_t, _ctx) {}
  // eslint-disable-next-line class-methods-use-this
  draw(_t, _ctx) {}
}

