import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { type Either, makeLeft, makeRight } from '@/infra/shared/either'
import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { LinkNotFoundError } from './errors/link-not-found-error'

const getLinkInput = z.object({
  shortUrl: z.string(),
})

type GetLinkInput = z.input<typeof getLinkInput>

type GetLinkOutput = {
  id: string
  originalUrl: string
  shortUrl: string
  accessCount: number
  createdAt: Date
}

export async function getLink(
  input: GetLinkInput
): Promise<Either<LinkNotFoundError, GetLinkOutput>> {
  const { shortUrl } = getLinkInput.parse(input)

  const [link] = await db
    .update(schema.links)
    .set({ accessCount: sql`${schema.links.accessCount} + 1` })
    .where(eq(schema.links.shortUrl, shortUrl))
    .returning({
      id: schema.links.id,
      originalUrl: schema.links.originalUrl,
      shortUrl: schema.links.shortUrl,
      accessCount: schema.links.accessCount,
      createdAt: schema.links.createdAt,
    })

  if (!link) {
    return makeLeft(new LinkNotFoundError())
  }

  return makeRight(link)
}
