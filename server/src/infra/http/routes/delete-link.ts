import { deleteLink } from '@/app/functions/delete-link'
import { isLeft, unwrapEither } from '@/infra/shared/either'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'

export const deleteLinkRoute: FastifyPluginAsyncZod = async server => {
  server.delete(
    '/links/:id',
    {
      schema: {
        summary: 'Delete a link',
        tags: ['links'],
        params: z.object({
          id: z.string(),
        }),
        response: {
          204: z.null(),
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params

      const result = await deleteLink({ id })

      if (isLeft(result)) {
        const error = unwrapEither(result)

        switch (error.constructor.name) {
          case 'LinkNotFoundError':
            return reply.status(404).send({ message: error.message })
          default:
            throw error
        }
      }

      return reply.status(204).send(null)
    }
  )
}
