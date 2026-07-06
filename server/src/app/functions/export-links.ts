import { env } from '@/env'
import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { type Either, makeRight } from '@/infra/shared/either'
import { createCsvStream } from '@/lib/csv'
import { randomFileName } from '@/lib/random-name'
import { r2 } from '@/lib/storage'
import { Upload } from '@aws-sdk/lib-storage'
import { asc } from 'drizzle-orm'

const PAGE_SIZE = 1000

async function* fetchLinksInBatches() {
  let page = 0

  while (true) {
    const links = await db
      .select({
        originalUrl: schema.links.originalUrl,
        shortUrl: schema.links.shortUrl,
        accessCount: schema.links.accessCount,
        createdAt: schema.links.createdAt,
      })
      .from(schema.links)
      .orderBy(asc(schema.links.id))
      .offset(page * PAGE_SIZE)
      .limit(PAGE_SIZE)

    for (const link of links) {
      yield link
    }

    if (links.length < PAGE_SIZE) {
      break
    }

    page++
  }
}

type ExportLinksOutput = {
  url: string
}

export async function exportLinks(): Promise<
  Either<never, ExportLinksOutput>
> {
  const fileName = randomFileName()
  const csvStream = createCsvStream(fetchLinksInBatches())

  const upload = new Upload({
    client: r2,
    params: {
      Bucket: env.CLOUDFLARE_BUCKET,
      Key: fileName,
      Body: csvStream,
      ContentType: 'text/csv',
    },
  })

  await upload.done()

  const url = `${env.CLOUDFLARE_PUBLIC_URL.replace(/\/$/, '')}/${fileName}`

  return makeRight({ url })
}
