const app = require('./app')
const config = require('./config/environment')
const logger = require('./utils/logger')

app.listen(config.port, () => logger.info(`API listening on http://localhost:${config.port} (database: ${config.dbClient})`))
