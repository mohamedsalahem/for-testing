const express = require('express')
const router = express.Router()
const homeController = require('../controllers/home.controller')

router.get('/carousels', homeController.getCarousels)

router.get('/brands', homeController.getBrands)

router.get('/banners', homeController.getBanners)

router.get('/influencers', homeController.getInfluencers)

router.get('/trends', homeController.getTrends)

module.exports = router
