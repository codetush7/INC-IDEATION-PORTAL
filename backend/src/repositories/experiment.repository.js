const base = require('./base')
const { toExperiment, toAsset } = require('../models/experiment.model')

const all = async criteria => (await base.find('experiments', criteria, 'created_at DESC')).map(toExperiment)
const byId = async id => (await all({ id }))[0]
const create = row => base.insert('experiments', { id: base.id(), ...row, created_at: base.now() })
const update = (id, changes) => base.update('experiments', changes, { id })
const assets = async () => (await base.find('reusable_assets', {}, 'created_at DESC')).map(toAsset)
const addAsset = row => base.insert('reusable_assets', { id: base.id(), ...row, created_at: base.now() })
const reuses = criteria => base.find('asset_reuses', criteria)
const addReuse = (asset_id, user_id) => base.insert('asset_reuses', { asset_id, user_id })

module.exports = { all, byId, create, update, assets, addAsset, reuses, addReuse }
