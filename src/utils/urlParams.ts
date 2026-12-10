export type ParsedUrlParams = {
  /** origin + pathname, e.g. `https://api.repliers.io/listings` */
  base: string
  /** decoded params in order of first appearance; repeated keys are grouped */
  params: Array<[key: string, values: string[]]>
}

/**
 * Parses an absolute http(s) URL into its decoded query params.
 * Accepts the value wrapped in double quotes, as JSON viewers render strings.
 * Returns null for anything that is not a URL with at least one query param.
 */
export const parseUrlParams = (text: string): ParsedUrlParams | null => {
  const value = text.trim().replace(/^"([\s\S]*)"$/, '$1')
  if (!/^https?:\/\//i.test(value)) return null

  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }

  const grouped = new Map<string, string[]>()
  url.searchParams.forEach((paramValue, key) => {
    const values = grouped.get(key)
    if (values) values.push(paramValue)
    else grouped.set(key, [paramValue])
  })

  if (!grouped.size) return null
  return { base: url.origin + url.pathname, params: [...grouped] }
}
