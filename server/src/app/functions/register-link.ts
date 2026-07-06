import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { type Either, makeLeft, makeRight } from '@/infra/shared/either'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { InvalidShortUrlFormatError } from './errors/invalid-short-url-format-error'
import { ShortUrlAlreadyExistsError } from './errors/short-url-already-exists-error'

const registerLinkInput = z.object({
  originalUrl: z.string().url(),
  shortUrl: z
    .string()
    .min(1)
    .regex(/^[a-zA-Z0-9-_]+$/),
})

type RegisterLinkInput = z.input<typeof registerLinkInput>

type RegisterLinkOutput = {
  id: string
  originalUrl: string
  shortUrl: string
  accessCount: number
  createdAt: Date
}

export async function registerLink(
  input: RegisterLinkInput
): Promise<
  Either<
    InvalidShortUrlFormatError | ShortUrlAlreadyExistsError,
    RegisterLinkOutput
  >
> {
  const parsedInput = registerLinkInput.safeParse(input)

  if (!parsedInput.success) {
    return makeLeft(new InvalidShortUrlFormatError())
  }

  const { originalUrl, shortUrl } = parsedInput.data

  const [linkWithSameShortUrl] = await db
    .select({ id: schema.links.id })
    .from(schema.links)
    .where(eq(schema.links.shortUrl, shortUrl))

  if (linkWithSameShortUrl) {
    return makeLeft(new ShortUrlAlreadyExistsError())
  }

  const [link] = await db
    .insert(schema.links)
    .values({ originalUrl, shortUrl })
    .returning({
      id: schema.links.id,
      originalUrl: schema.links.originalUrl,
      shortUrl: schema.links.shortUrl,
      accessCount: schema.links.accessCount,
      createdAt: schema.links.createdAt,
    })

  return makeRight(link)
}
