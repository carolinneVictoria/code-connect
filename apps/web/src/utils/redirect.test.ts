import { getRedirectTarget } from './redirect'

describe('getRedirectTarget', () => {
  it('returns internal paths and falls back to home otherwise', () => {
    expect(getRedirectTarget({ from: '/posts/1?x=1' })).toBe('/posts/1?x=1')
    expect(getRedirectTarget({ from: 'https://evil.example' })).toBe('/')
    expect(getRedirectTarget({ from: '//evil.example' })).toBe('/')
    expect(getRedirectTarget(null)).toBe('/')
  })
})
