import { describe, expect, it } from 'vitest'
import { countThisWeek, nextSessionId, programWeek, startOfWeek } from './schedule'
import { LOADER_MESSAGES, pickRandom } from './messages'

describe('nextSessionId', () => {
  it('commence la semaine par la séance 1', () => {
    expect(nextSessionId([])).toBe(1)
  })

  it('propose la première séance pas encore faite cette semaine', () => {
    expect(nextSessionId([1])).toBe(2)
    expect(nextSessionId([1, 2, 3])).toBe(4)
    expect(nextSessionId([2])).toBe(1)
  })

  it('repart de la séance 1 quand la semaine est complète', () => {
    expect(nextSessionId([1, 2, 3, 4])).toBe(1)
  })
})

describe('semaine', () => {
  // mercredi 7 janvier 2027, 18 h
  const wednesday = new Date(2027, 0, 7, 18)

  it('commence le lundi', () => {
    const start = startOfWeek(wednesday)
    expect(start.getDay()).toBe(1)
    expect(start.getDate()).toBe(4)
  })

  it('compte seulement les séances de la semaine en cours', () => {
    const sunday = new Date(2027, 0, 3, 10).getTime()
    const monday = new Date(2027, 0, 4, 9).getTime()
    expect(countThisWeek([sunday, monday, wednesday.getTime()], wednesday)).toBe(2)
  })

  it('calcule la semaine du programme', () => {
    const first = new Date(2027, 0, 4).getTime()
    expect(programWeek(undefined, wednesday)).toBe(1)
    expect(programWeek(first, new Date(2027, 0, 20))).toBe(3)
  })
})

describe('messages', () => {
  it('tire un message de la liste', () => {
    expect(pickRandom(LOADER_MESSAGES, () => 0)).toBe(LOADER_MESSAGES[0])
    expect(pickRandom(LOADER_MESSAGES, () => 0.999)).toBe(LOADER_MESSAGES.at(-1))
  })
})
