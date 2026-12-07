import { describe, expect, it } from 'vitest'
import { createState, snapshot, start, update } from './engine'

describe('Demiurge game engine', () => {
  it('starts in the egg state and hatches into the first life', () => {
    const state = createState()
    expect(state.phase).toBe('title')

    start(state)
    expect(state.phase).toBe('hatching')

    for (let i = 0; i < 27; i += 1) update(state, 0.1)
    expect(state.phase).toBe('alive')
    expect(state.life).toBe(0)
  })

  it('includes the lullaby timer in the HUD snapshot', () => {
    const state = createState()
    state.lullaby = 4.5
    expect(snapshot(state).lullaby).toBe(4.5)
  })
})
