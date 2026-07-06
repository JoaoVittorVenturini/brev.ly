import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { isLeft, isRight, unwrapEither } from '@/infra/shared/either'
import { eq } from 'drizzle-orm'
import { randomUUID } from 'node:crypto'
import { beforeEach, describe, expect, it } from 'vitest'
import { InvalidShortUrlFormatError } from './errors/invalid-short-url-format-error'
import { ShortUrlAlreadyExistsError } from './errors/short-url-already-exists-error'
import { registerLink } from './register-link'

describe('register link', () => {
  beforeEach(async () => {
    await db.delete(schema.links)
  })

  it('should be able to register a link', async () => {
    const shortUrl = randomUUID()

    const sut = await registerLink({
      originalUrl: 'https://example.com',
      shortUrl,
    })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut)).toMatchObject({
      originalUrl: 'https://example.com',
      shortUrl,
      accessCount: 0,
    })

    const [linkOnDatabase] = await db
      .select()
      .from(schema.links)
      .where(eq(schema.links.shortUrl, shortUrl))

    expect(linkOnDatabase).toBeTruthy()
  })

  it('should not be able to register a link with a malformed short URL', async () => {
    const sut = await registerLink({
      originalUrl: 'https://example.com',
      shortUrl: 'invalid short url!',
    })

    expect(isLeft(sut)).toBe(true)
    expect(unwrapEither(sut)).toBeInstanceOf(InvalidShortUrlFormatError)
  })

  it('should not be able to register a link with an already existing short URL', async () => {
    const shortUrl = randomUUID()

    await registerLink({ originalUrl: 'https://example.com', shortUrl })

    const sut = await registerLink({
      originalUrl: 'https://another-example.com',
      shortUrl,
    })

    expect(isLeft(sut)).toBe(true)
    expect(unwrapEither(sut)).toBeInstanceOf(ShortUrlAlreadyExistsError)
  })
})
