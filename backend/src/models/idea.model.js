const STATUS = {
  DRAFT: 'Draft', SUBMITTED: 'Submitted', COMMUNITY_FEEDBACK: 'Community feedback', EXPERT_REVIEW: 'Expert review',
  CHANGES_REQUESTED: 'Changes requested', APPROVED: 'Approved', POC: 'PoC', IMPLEMENTATION: 'Implementation',
  VALUE_REALISED: 'Value realised', REJECTED: 'Rejected', PARKED: 'Parked'
}
const PIPELINE = ['SUBMITTED', 'COMMUNITY_FEEDBACK', 'EXPERT_REVIEW', 'APPROVED', 'POC', 'IMPLEMENTATION', 'VALUE_REALISED']
const EDITABLE = ['DRAFT', 'CHANGES_REQUESTED']
const OPEN_FOR_FEEDBACK = [...PIPELINE, 'CHANGES_REQUESTED']

const toIdea = r => r && {
  id: r.id, number: r.idea_no, title: r.title, problem: r.problem, solution: r.solution, benefits: r.benefits,
  category: r.category, ideaType: r.idea_type, businessUnit: r.business_unit, customer: r.customer, tags: r.tags,
  benefitType: r.benefit_type, estimatedValue: Number(r.estimated_value || 0), estimatedHours: Number(r.estimated_hours || 0),
  effort: r.effort, skillsNeeded: r.skills_needed, risks: r.risks, status: r.status, authorId: r.author_id,
  sponsorId: r.sponsor_id, leadId: r.lead_id, startDate: r.start_date, targetDate: r.target_date,
  progress: r.progress || 0, health: r.health || 'On track', submittedAt: r.submitted_at, decidedAt: r.decided_at, createdAt: r.created_at
}
module.exports = { STATUS, PIPELINE, EDITABLE, OPEN_FOR_FEEDBACK, toIdea }
