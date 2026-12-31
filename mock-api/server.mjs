import { createServer } from 'node:http'

const port = Number(process.env.PORT || 4000)

const branches = [
  { id: 91001, name: 'فرع تجريبي - النخيل' },
  { id: 91002, name: 'فرع تجريبي - الندى' },
]

const server = createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')

  if (request.method === 'GET' && request.url === '/branches') {
    response.writeHead(200)
    response.end(JSON.stringify({ data: branches }))
    return
  }

  response.writeHead(404)
  response.end(JSON.stringify({ statusCode: 404, message: 'Mock route not found' }))
})

server.listen(port, '127.0.0.1', () => {
  process.stdout.write(`DEV-ONLY FICTIONAL DATA — mock API listening on http://127.0.0.1:${port}\n`)
})