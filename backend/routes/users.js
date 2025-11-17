const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { authenticateToken, checkPermission } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all users (requires users.read permission)
router.get('/', checkPermission('users.read'), userController.getAllUsers);

// Get user by ID (requires users.read permission)
router.get('/:id', checkPermission('users.read'), userController.getUserById);

// Create user (requires users.create permission)
router.post('/', [
  checkPermission('users.create'),
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().withMessage('Invalid email address'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role_id').isInt().withMessage('Valid role ID is required')
], userController.createUser);

// Update user (requires users.update permission)
router.put('/:id', checkPermission('users.update'), userController.updateUser);

// Delete user (requires users.delete permission - admin only)
router.delete('/:id', checkPermission('all'), userController.deleteUser);

module.exports = router;
