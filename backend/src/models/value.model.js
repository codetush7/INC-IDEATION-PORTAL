const toValue = r => ({
  id: r.id, ideaId: r.idea_id, period: r.period, plannedSavings: Number(r.planned_savings || 0), plannedHours: Number(r.planned_hours || 0),
  actualSavings: Number(r.actual_savings || 0), actualHours: Number(r.actual_hours || 0), revenue: Number(r.revenue || 0),
  customers: Number(r.customers || 0), customerImpact: r.customer_impact, evidence: r.evidence, recordedById: r.recorded_by, verifiedById: r.verified_by
})
module.exports = { toValue }
