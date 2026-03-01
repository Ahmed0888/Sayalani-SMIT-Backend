// const express = require('express');
// const router = express.Router();
// const { protect } = require('../middlewares/authMiddleware');
// const { authorize } = require('../middlewares/roleMiddleware');
// const {
//     register,
//     login,
//     getMe,
//     getUsers,
//     updateUser,
//     deleteUser,
// } = require('../controllers/authController');

// router.post('/register', protect, authorize('admin'), register);
// router.post('/login', login);
// router.get('/me', protect, getMe);
// router.get('/users', protect, authorize('admin'), getUsers);
// router.put('/users/:id', protect, authorize('admin'), updateUser);
// router.delete('/users/:id', protect, authorize('admin'), deleteUser);

// module.exports = router;


const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const {
    register,
    login,
    getMe,
    getUsers,
    updateUser,
    deleteUser,
} = require('../controllers/authController');

// ✅ PUBLIC ROUTES (no auth needed)
router.post('/register', register);        // Token nahi chahiye
router.post('/login', login);              // Token nahi chahiye

// ✅ PROTECTED ROUTES (token + role chahiye)
router.get('/me', protect, getMe);
router.get('/users', protect, authorize('admin'), getUsers);
router.put('/users/:id', protect, authorize('admin'), updateUser);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
