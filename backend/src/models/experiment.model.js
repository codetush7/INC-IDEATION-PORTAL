const OUTCOMES = ['Pending', 'Scale', 'Pivot', 'Stop']
const toExperiment = r => ({ id: r.id, ideaId: r.idea_id, hypothesis: r.hypothesis, successCriteria: r.success_criteria, prototypeUrl: r.prototype_url, findings: r.findings, progress: r.progress || 0, result: r.outcome })
const toAsset = r => ({ id: r.id, name: r.name, type: r.asset_type, description: r.description, url: r.url, tags: r.tags, ownerId: r.owner_id })
module.exports = { OUTCOMES, toExperiment, toAsset }
