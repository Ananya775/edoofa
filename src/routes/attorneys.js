const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const validate = require('../middlewares/validation');
const role = require('../middlewares/role');
const auth = require('../middlewares/auth');
const { list, getById, create, update, remove, listValidators, upsertValidators } = require('../controllers/attorneyController');

const router = express.Router();

// Multer setup for profile image uploads
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		const dir = path.join(__dirname, '..', '..', 'public', 'images', 'attorneys');
		try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
		cb(null, dir);
	},
	filename: (req, file, cb) => {
		const safeName = file.originalname.replace(/[^a-z0-9.\- _]/gi, '_');
		cb(null, `${Date.now()}-${safeName}`);
	}
});

const upload = multer({
	storage,
	limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
	fileFilter: (req, file, cb) => {
		const ok = /\.(jpg|jpeg|png|gif|webp)$/i.test(file.originalname);
		cb(null, ok);
	}
});

router.get('/', listValidators, validate, list);
router.get('/:id', getById);

// Admin routes (optional)
// Accept multipart form for creating/updating attorneys with optional `profileImage` file
router.post('/', auth(), role(['admin']), upload.single('profileImage'), upsertValidators, validate, create);
router.put('/:id', auth(), role(['admin']), upload.single('profileImage'), upsertValidators, validate, update);
router.delete('/:id', auth(), role(['admin']), remove);

module.exports = router;
