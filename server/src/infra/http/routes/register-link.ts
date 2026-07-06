import { registerLink } from '@/app/functions/register-link'
import { isLeft, unwrapEither } from '@/infra/shared/either'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'

export const registerLinkRoute: FastifyPluginAsyncZod = async server => {
  server.post(
    '/links',
    {
      schema: {
        summary: 'Register a link',
        tags: ['links'],
        body: z.object({
          originalUrl: z.url(),
          shortUrl: z.string(),
        }),
        response: {
          201: z.object({
            id: z.string(),
            originalUrl: z.url(),
            shortUrl: z.string(),
            accessCount: z.number(),
            createdAt: z.date(),
          }),
          400: z.object({ message: z.string() }),
          409: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const { originalUrl, shortUrl } = request.body

      const result = await registerLink({ originalUrl, shortUrl })

      if (isLeft(result)) {
        const error = unwrapEither(result)

        switch (error.constructor.name) {
          case 'InvalidShortUrlFormatError':
            return reply.status(400).send({ message: error.message })
          case 'ShortUrlAlreadyExistsError':
            return reply.status(409).send({ message: error.message })
          default:
            throw error
        }
      }

      const link = unwrapEither(result)

      return reply.status(201).send(link)
    }
  )
}
