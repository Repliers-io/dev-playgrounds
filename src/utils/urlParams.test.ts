import { parseUrlParams } from './urlParams'

describe('utils/urlParams', () => {
  const nlpUrl =
    'https://api.repliers.io/listings?propertyType=Detached&status=U&lastStatus=Exp&lastStatus=Ter&minUnavailableDate=2026-06-05&swimmingPool=not%3Anull&swimmingPool=notContains%3Anone&swimmingPool=notContains%3Acommunity&type=sale&operator=and%3AswimmingPool'

  it('decodes params and groups repeated keys in order of first appearance', () => {
    expect(parseUrlParams(nlpUrl)).toEqual({
      base: 'https://api.repliers.io/listings',
      params: [
        ['propertyType', ['Detached']],
        ['status', ['U']],
        ['lastStatus', ['Exp', 'Ter']],
        ['minUnavailableDate', ['2026-06-05']],
        [
          'swimmingPool',
          ['not:null', 'notContains:none', 'notContains:community']
        ],
        ['type', ['sale']],
        ['operator', ['and:swimmingPool']]
      ]
    })
  })

  it('accepts a value wrapped in double quotes, as the JSON view renders it', () => {
    expect(parseUrlParams(`"${nlpUrl}"`)?.params[0]).toEqual([
      'propertyType',
      ['Detached']
    ])
  })

  it('decodes spaces and keeps empty values', () => {
    expect(
      parseUrlParams('https://x.io/locations?search=Main%20St&q=a+b&empty=')
        ?.params
    ).toEqual([
      ['search', ['Main St']],
      ['q', ['a b']],
      ['empty', ['']]
    ])
  })

  it('returns null for non-URLs and URLs without query params', () => {
    expect(parseUrlParams('Detached')).toBeNull()
    expect(parseUrlParams('/listings?status=A')).toBeNull()
    expect(parseUrlParams('ftp://x.io/a?b=c')).toBeNull()
    expect(parseUrlParams('https://api.repliers.io/listings')).toBeNull()
    expect(parseUrlParams('https://')).toBeNull()
  })
})
