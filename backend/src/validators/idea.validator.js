const { text, number } = require('./common')

/** Turns a request body into database columns. Drafts may be incomplete. */
module.exports = function validateIdea(d, submit) {
  return {
    title: text(d.title, 'Title', 150, true),
    problem: text(d.problem, 'Problem statement', 5000, submit),
    solution: text(d.solution, 'Proposed solution', 5000, submit),
    benefits: text(d.benefits, 'Expected benefits', 2000, submit),
    category: text(d.category, 'Category', 50, true),
    idea_type: text(d.ideaType, 'Idea type', 30),
    business_unit: text(d.businessUnit, 'Business unit', 100),
    customer: text(d.customer, 'Customer', 100),
    tags: text(d.tags, 'Tags', 300),
    benefit_type: text(d.benefitType, 'Benefit type', 40),
    estimated_value: number(d.estimatedValue, 'Estimated value'),
    estimated_hours: number(d.estimatedHours, 'Estimated hours', 1e8),
    effort: ['S', 'M', 'L'].includes(d.effort) ? d.effort : 'M',
    skills_needed: text(d.skillsNeeded, 'Skills needed', 300),
    risks: text(d.risks, 'Risks', 2000)
  }
}
