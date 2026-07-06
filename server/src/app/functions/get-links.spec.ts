import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { isRight, unwrapEither } from '@/infra/shared/either'
import { randomUUID } from 'node:crypto'
import { beforeEach, describe, expect, it } from 'vitest'
import { getLinks } from './get-links'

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

describe('get links', () => {
  beforeEach(async () => {
    await db.delete(schema.links)
  })

  it('should be able to list all registered links', async () => {
    await createLink({ originalUrl: 'https://example.com/a' })
    await createLink({ originalUrl: 'https://example.com/b' })

    const sut = await getLinks({})

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).links).toHaveLength(2)
    expect(unwrapEither(sut).total).toBe(2)
  })

  it('should be able to filter links by search query', async () => {
    await createLink({ originalUrl: 'https://example.com/banana' })
    await createLink({ originalUrl: 'https://example.com/apple' })

    const sut = await getLinks({ searchQuery: 'banana' })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).links).toHaveLength(1)
    expect(unwrapEither(sut).links[0].originalUrl).toBe(
      'https://example.com/banana'
    )
  })

  it('should be able to paginate links', async () => {
    for (let i = 0; i < 3; i++) {
      await createLink()
    }

    const sut = await getLinks({ page: 1, pageSize: 2 })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).links).toHaveLength(2)
    expect(unwrapEither(sut).total).toBe(3)
  })

  it('should return an empty list when there are no links', async () => {
    const sut = await getLinks({})

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).links).toHaveLength(0)
    expect(unwrapEither(sut).total).toBe(0)
  })
})
