const CRITERIA = { businessValue: 25, customerImpact: 20, feasibility: 20, alignment: 15, effort: 10, scalability: 10 }
const weightedScore = ratings => Math.round(Object.entries(CRITERIA).reduce((sum, [k, w]) => sum + w * ratings[k] / 5, 0))
module.exports = { CRITERIA, weightedScore }
