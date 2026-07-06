import { Readable } from 'node:stream'

type CsvRow = {
  originalUrl: string
  shortUrl: string
  accessCount: number
  createdAt: Date
}

const HEADER = 'original_url,short_url,access_count,created_at\n'

function escapeCsvValue(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }

  return value
}

function rowToCsvLine(row: CsvRow): string {
  return (
    [
      escapeCsvValue(row.originalUrl),
      escapeCsvValue(row.shortUrl),
      row.accessCount.toString(),
      row.createdAt.toISOString(),
    ].join(',') + '\n'
  )
}

export function createCsvStream(
  rows: AsyncIterable<CsvRow> | Iterable<CsvRow>
): Readable {
  async function* generate() {
    yield HEADER

    for await (const row of rows) {
      yield rowToCsvLine(row)
    }
  }

  return Readable.from(generate())
}
