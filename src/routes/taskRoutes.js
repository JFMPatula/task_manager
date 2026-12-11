const express = require('express');
const taskController = require('../controllers/taskController');

const router = express.Router();

router.get('/', (req, res) => res.redirect('/tasks'));

router.get('/tasks', taskController.index);
router.get('/tasks/new', taskController.newForm);
router.post('/tasks', taskController.create);
router.get('/tasks/:id/edit', taskController.editForm);
router.put('/tasks/:id', taskController.update);
router.post('/tasks/:id/status', taskController.updateStatus);
router.delete('/tasks/:id', taskController.destroy);

module.exports = router;
