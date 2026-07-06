export class InvalidShortUrlFormatError extends Error {
  constructor() {
    super(
      'Short URL is malformed. Use only letters, numbers, hyphens and underscores.'
    )
    this.name = 'InvalidShortUrlFormatError'
  }
}
