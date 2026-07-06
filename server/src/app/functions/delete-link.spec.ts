import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { isLeft, isRight, unwrapEither } from '@/infra/shared/either'
import { eq } from 'drizzle-orm'
import { randomUUID } from 'node:crypto'
import { beforeEach, describe, expect, it } from 'vitest'
import { deleteLink } from './delete-link'
import { LinkNotFoundError } from './errors/link-not-found-error'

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

describe('delete link', () => {
  beforeEach(async () => {
    await db.delete(schema.links)
  })

  it('should be able to delete a link', async () => {
    const link = await createLink()

    const sut = await deleteLink({ id: link.id })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut)).toEqual({ id: link.id })

    const [linkOnDatabase] = await db
      .select()
      .from(schema.links)
      .where(eq(schema.links.id, link.id))

    expect(linkOnDatabase).toBeUndefined()
  })

  it('should not be able to delete a link that does not exist', async () => {
    const sut = await deleteLink({ id: randomUUID() })

    expect(isLeft(sut)).toBe(true)
    expect(unwrapEither(sut)).toBeInstanceOf(LinkNotFoundError)
  })
})
