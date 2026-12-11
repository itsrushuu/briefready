import path from 'node:path'
import { createServer as createHttpServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import { generateBrief } from './gemini.mjs'
import { validateRequestText } from './brief-schema.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const app = express()
const httpServer = createHttpServer(app)
const port = Number.parseInt(process.env.PORT || '3000', 10)
const isProduction = process.env.NODE_ENV === 'production'

app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: isProduction ? ["'self'"] : ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:'],
      connectSrc: ["'self'", 'ws:', 'wss:'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'self'", 'https://*.manus.computer', 'https://*.manus.space', 'https://manus.im', 'https://*.manus.im'],
    },
  },
  crossOriginEmbedderPolicy: false,
  xFrameOptions: false,
}))
app.use(express.json({ limit: '32kb' }))

app.get('/health', (_req, res) => {
  const configured = Boolean(process.env.GEMINI_API_KEY?.trim())
  return res.status(configured ? 200 : 503).json({ status: configured ? 'healthy' : 'not_configured' })
})

const generationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { detail: 'You’ve reached the brief-generation limit for now. Please try again later.' },
})

app.post('/api/v1/generate', generationLimiter, async (req, res) => {
  const requestText = req.body?.request_text
  const validationError = validateRequestText(requestText)
  if (validationError) return res.status(400).json({ detail: validationError })

  try {
    const brief = await generateBrief(requestText)
    return res.status(200).json(brief)
  } catch (error) {
    if (error?.status === 503) return res.status(503).json({ detail: error.message })
    console.error('Brief generation failed:', error instanceof Error ? error.message : 'Unknown error')
    return res.status(502).json({ detail: 'Brief generation could not be completed. Please try again in a moment.' })
  }
})

app.use((error, _req, res, _next) => {
  void _next
  if (error?.type === 'entity.too.large') return res.status(413).json({ detail: 'The request is too large to process.' })
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ detail: 'The request body must be valid JSON.' })
  console.error('Request failed:', error instanceof Error ? error.message : 'Unknown error')
  return res.status(500).json({ detail: 'Something went wrong. Please try again.' })
})

if (isProduction) {
  const distDir = path.join(rootDir, 'dist')
  app.use(express.static(distDir, { index: false, maxAge: '1h' }))
  app.get('/{*splat}', (_req, res) => res.sendFile(path.join(distDir, 'index.html')))
} else {
  const { createServer: createViteServer } = await import('vite')
  const vite = await createViteServer({
    root: rootDir,
    server: {
      middlewareMode: true,
      ws: {
        server: httpServer,
        clientPort: Number.parseInt(process.env.VITE_HMR_CLIENT_PORT || String(port), 10),
      },
    },
    appType: 'spa',
  })
  app.use(vite.middlewares)
}

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`BriefReady listening on 0.0.0.0:${port} (${isProduction ? 'production' : 'development'})`)
})
