import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { isLeft, isRight, unwrapEither } from '@/infra/shared/either'
import { randomUUID } from 'node:crypto'
import { beforeEach, describe, expect, it } from 'vitest'
import { LinkNotFoundError } from './errors/link-not-found-error'
import { getLink } from './get-link'

async function createLink(overrides: Partial<typeof schema.links.$inferInsert> = {}) {
  const [link] = await db
    .insert(schema.links)
    .values({
      originalUrl: 'https://example.com',
      shortUrl: randomUUID(),
      ...overrides,
    })
    .returning()

  return link
}

describe('get link', () => {
  beforeEach(async () => {
    await db.delete(schema.links)
  })

  it('should be able to get the original URL from a short URL', async () => {
    const link = await createLink({ originalUrl: 'https://example.com/x' })

    const sut = await getLink({ shortUrl: link.shortUrl })

    expect(isRight(sut)).toBe(true)
    if (!isRight(sut)) {
      throw new Error('Expected right')
    }
    expect(sut.right.originalUrl).toBe('https://example.com/x')
  })

  it('should increment the access count when getting a link', async () => {
    const link = await createLink()

    const sut = await getLink({ shortUrl: link.shortUrl })

    expect(isRight(sut)).toBe(true)
    if (!isRight(sut)) {
      throw new Error('Expected right')
    }
    expect(sut.right.accessCount).toBe(1)

    const sut2 = await getLink({ shortUrl: link.shortUrl })

    if (!isRight(sut2)) {
      throw new Error('Expected right')
    }
    expect(sut2.right.accessCount).toBe(2)
  })

  it('should not be able to get a link that does not exist', async () => {
    const sut = await getLink({ shortUrl: 'non-existing-short-url' })

    expect(isLeft(sut)).toBe(true)
    expect(unwrapEither(sut)).toBeInstanceOf(LinkNotFoundError)
  })
})
