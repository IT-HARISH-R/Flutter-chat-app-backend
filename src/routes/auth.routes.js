const router = require('express').Router();
const ctrl = require('../controllers/auth.controller');
const protect = require('../middleware/auth');

router.post('/signup',  ctrl.signup);
router.post('/login',   ctrl.login);
router.post('/refresh', ctrl.refresh);
router.post('/logout',  protect, ctrl.logout);
router.get('/me',       protect, (req, res) => res.json(req.user));

module.exports = router;