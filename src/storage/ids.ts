export function slugify(name: string): string {
  const lowered = name.toLowerCase()
  let slug = ''
  let lastWasHyphen = false

  for (const character of lowered) {
    const isLower = character >= 'a' && character <= 'z'
    const isDigit = character >= '0' && character <= '9'

    if (isLower || isDigit) {
      slug += character
      lastWasHyphen = false
    } else if (!lastWasHyphen && slug.length > 0) {
      slug += '-'
      lastWasHyphen = true
    }
  }

  if (slug.endsWith('-')) {
    slug = slug.slice(0, slug.length - 1)
  }

  return slug
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 8)
}

export function beanId(createdAt: number): string {
  return `bean-${createdAt.toString(36)}-${randomSuffix()}`
}

export function brewId(createdAt: number): string {
  return `brew-${createdAt.toString(36)}-${randomSuffix()}`
}
