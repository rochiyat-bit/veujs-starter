const express = require('express');
const { body } = require('express-validator');
const roleController = require('../controllers/roleController');
const { authenticateToken, checkPermission } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all roles (requires roles.read permission)
router.get('/', checkPermission('roles.read'), roleController.getAllRoles);

// Get role by ID (requires roles.read permission)
router.get('/:id', checkPermission('roles.read'), roleController.getRoleById);

// Create role (admin only)
router.post('/', [
  checkPermission('all'),
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('description').optional().trim(),
  body('permissions').isArray().withMessage('Permissions must be an array')
], roleController.createRole);

// Update role (admin only)
router.put('/:id', checkPermission('all'), roleController.updateRole);

// Delete role (admin only)
router.delete('/:id', checkPermission('all'), roleController.deleteRole);

module.exports = router;
