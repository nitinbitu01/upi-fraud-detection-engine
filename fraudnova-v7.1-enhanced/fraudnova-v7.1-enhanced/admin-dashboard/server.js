import express from 'express'
import cors from 'cors'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
app.use(cors())
app.use(express.json())

// Serve static files from dist folder
app.use(express.static(join(__dirname, 'dist')))

// API proxy
app.use('/api', (req, res) => {
  const target = 'http://localhost:8100'
  const path = req.url
  const url = `${target}${path}`

  fetch(url, {
    method: req.method,
    headers: {
      ...req.headers,
      'Content-Type': 'application/json',
    },
    body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined,
  })
    .then(response => response.json())
    .then(data => res.json(data))
    .catch(error => res.status(500).json({ error: error.message }))
})

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist/index.html'))
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Admin Dashboard server running on port ${PORT}`)
})
