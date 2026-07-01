const reviewService = require('../services/review.service')

async function getReviews(req, res) {
  try {
    const reviews = await reviewService.getReviews(req.params.id)
    res.json(reviews)
  } catch (err) {
    req.log.error('Error fetching reviews: ' + err.message)
    res.status(500).json({ error: 'Failed to load reviews' })
  }
}

async function createReview(req, res) {
  try {
    const review = await reviewService.createReview(req.user.id, req.params.id, req.body)
    res.status(201).json(review)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 404) return res.status(404).json({ error: err.message })
    if (err.status === 409) return res.status(409).json({ error: err.message })
    req.log.error('Error creating review: ' + err.message)
    res.status(500).json({ error: 'Failed to create review' })
  }
}

async function updateReview(req, res) {
  try {
    const review = await reviewService.updateReview(req.user.id, req.params.id, req.body)
    res.json(review)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error updating review: ' + err.message)
    res.status(500).json({ error: 'Failed to update review' })
  }
}

async function deleteReview(req, res) {
  try {
    const result = await reviewService.deleteReview(req.user.id, req.params.id)
    res.json(result)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error deleting review: ' + err.message)
    res.status(500).json({ error: 'Failed to delete review' })
  }
}

module.exports = { getReviews, createReview, updateReview, deleteReview }
