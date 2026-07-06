import type { FastifyError, FastifyInstance } from 'fastify'
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod'

const domainErrorStatusCode: Record<string, number> = {
  LinkNotFoundError: 404,
  InvalidShortUrlFormatError: 400,
  ShortUrlAlreadyExistsError: 409,
}

export function errorHandlerPlugin(server: FastifyInstance) {
  server.setErrorHandler<FastifyError | Error>((error, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(error)) {
      return reply.status(400).send({
        message: 'Validation error.',
        issues: error.validation,
      })
    }

    const statusCode = domainErrorStatusCode[error.constructor.name]

    if (statusCode) {
      return reply.status(statusCode).send({ message: error.message })
    }

    request.log.error(error)

    return reply.status(500).send({ message: 'Internal server error.' })
  })
}
