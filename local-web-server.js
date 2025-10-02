import express from "express"
import serveIndex from "serve-index"
import fs from "fs"
import path from "path"
import http from "http"
import https from "https"
import { fileURLToPath } from "url"

const directory = process.argv[2]
const httpPort = process.argv[3]
const httpsPort = process.argv[4]

const app = express()
app.use(express.json())

app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    setResponseHeaders(res, "")
    res.status(200).end()
    return
  }
  next()
})

app.post("/echo", (request, response) => {
  console.log(request.body)
  setResponseHeaders(response, "")
  response
    .status(200)
    .send({ success: true })
})

app.use(express.static(directory, { setHeaders: setResponseHeaders }))
app.use(serveIndex(directory, { icons: true }))

const httpServer = http.createServer(app)
httpServer.listen(httpPort, () => {
  console.log(`HTTP server running on http://localhost:${httpPort}`)
})

const dirname = path.dirname(fileURLToPath(import.meta.url))
const key = fs.readFileSync(path.join(dirname, "local-web-server.key"))
const cert = fs.readFileSync(path.join(dirname, "local-web-server.cert"))
const httpsServer = https.createServer({ key, cert }, app)
httpsServer.listen(httpsPort, () => {
  console.log(`HTTPS server running on https://localhost:${httpsPort}`)
})

function setResponseHeaders(response, path) {
  response.setHeader("Access-Control-Allow-Origin", "*")
  response.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS, PUT, DELETE")
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")
  if (path.endsWith(".js")) {
    response.setHeader("Content-Type", "application/javascript")
  } else if (path.endsWith(".css")) {
    response.setHeader("Content-Type", "text/css")
  }
}