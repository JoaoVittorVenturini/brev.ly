import { randomUUID } from 'node:crypto'

export function randomFileName(): string {
  return `${randomUUID()}.csv`
}
