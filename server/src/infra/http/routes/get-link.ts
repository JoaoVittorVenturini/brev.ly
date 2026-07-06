import { getLink } from '@/app/functions/get-link'
import { isLeft, unwrapEither } from '@/infra/shared/either'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'

export const getLinkRoute: FastifyPluginAsyncZod = async server => {
  server.get(
    '/links/:shortUrl',
    {
      schema: {
        summary: 'Get a link',
        tags: ['links'],
        params: z.object({
          shortUrl: z.string(),
        }),
        response: {
          200: z.object({
            id: z.string(),
            originalUrl: z.string(),
            shortUrl: z.string(),
            accessCount: z.number(),
            createdAt: z.date(),
          }),
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const { shortUrl } = request.params

      const result = await getLink({ shortUrl })

      if (isLeft(result)) {
        const error = unwrapEither(result)

        switch (error.constructor.name) {
          case 'LinkNotFoundError':
            return reply.status(404).send({ message: error.message })
          default:
            throw error
        }
      }

      const link = unwrapEither(result)

      return reply.status(200).send(link)
    }
  )
}
