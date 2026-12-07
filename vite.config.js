import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import generateCakeConcept from './api/generate-cake-concept.js'

function cakeConceptApi() {
  return {
    name: 'cake-concept-api',
    configureServer(server) {
      server.middlewares.use('/api/generate-cake-concept', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Use POST to request a cake concept.' }))
          return
        }

        let body = ''
        let tooLarge = false
        req.setEncoding('utf8')
        req.on('data', (chunk) => {
          if (!tooLarge) {
            body += chunk
            if (body.length > 10000) {
              body = ''
              tooLarge = true
            }
          }
        })
        req.on('end', async () => {
          if (res.writableEnded) return

          if (tooLarge) {
            res.statusCode = 413
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Request is too large.' }))
            return
          }

          try {
            req.body = JSON.parse(body)
          } catch {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Request must contain valid JSON.' }))
            return
          }

          try {
            await generateCakeConcept(req, res)
          } catch (error) {
            console.error('Cake concept API failed:', error)
            if (!res.writableEnded) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Unable to generate a cake concept.' }))
            }
          }
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['OPENAI_'])
  if (env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY) {
    process.env.OPENAI_API_KEY = env.OPENAI_API_KEY
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      cakeConceptApi(),
    ],
  }
})