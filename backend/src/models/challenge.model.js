const toChallenge = r => ({ id: r.id, title: r.title, description: r.description, theme: r.theme, sponsorId: r.sponsor_id, closesOn: r.closes_on, reward: r.reward })
module.exports = { toChallenge }
