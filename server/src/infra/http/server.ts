import { env } from '@/env'
import fastifyCors from '@fastify/cors'
import { fastify } from 'fastify'
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod'
import { errorHandlerPlugin } from './plugins/error-handler'
import { deleteLinkRoute } from './routes/delete-link'
import { exportLinksRoute } from './routes/export-links'
import { getLinkRoute } from './routes/get-link'
import { getLinksRoute } from './routes/get-links'
import { registerLinkRoute } from './routes/register-link'

const server = fastify({ logger: true })

server.setValidatorCompiler(validatorCompiler)
server.setSerializerCompiler(serializerCompiler)

errorHandlerPlugin(server)

server.register(fastifyCors, {
  origin: true,
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
})

server.register(getLinksRoute)
server.register(exportLinksRoute)
server.register(getLinkRoute)
server.register(registerLinkRoute)
server.register(deleteLinkRoute)

server.listen({ port: env.PORT, host: '0.0.0.0' })
