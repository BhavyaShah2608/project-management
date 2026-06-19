const Task = require('../models/Task');
const Project = require('../models/Project');
const { logActivity } = require('../config/socket');

// @route  GET /api/tasks
const getTasks = async (req, res) => {
    try {
        const { search, status, priority, projectId, page = 1, limit = 6} = req.query;

        const filter = { assignedTo: req.user._id };
        if (projectId) filter.projectId = projectId;
        if (status) filter.status = status;
        if (priority) filter.priority = priority;
        if (search) filter.title = { $regex: search, $options: 'i' };

        const total = await Task.countDocuments(filter);
        const tasks = await Task.find(filter)
            .populate('assignedTo', 'name email')
            .populate('projectId', 'name')
            .sort({ createdAt: -1 })
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit));

        res.json({
            success: true,
            count: tasks.length,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            data: tasks,
        });
    } catch (error) {
        console.error('GET TASKS ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @route  GET /api/tasks/:id
const getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('assignedTo', 'name email')
            .populate('projectId', 'name');

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        if (!task.assignedTo || task.assignedTo._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to view this task' });
        }

        res.json({ success: true, data: task });
    } catch (error) {
        console.error('GET TASK ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @route  POST /api/tasks
const createTask = async (req, res) => {
    try {
        const { title, description, status, priority, dueDate, assignedTo, projectId } = req.body;

        if (!title) {
            return res.status(400).json({ success: false, message: 'Task title is required' });
        }

        if (!projectId) {
            return res.status(400).json({ success: false, message: 'Project ID is required' });
        }

        // check project exists
        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        const task = await Task.create({
            title,
            description,
            status: status || 'Backlog',
            priority: priority || 'Medium',
            dueDate,
            assignedTo: assignedTo || null,
            projectId,
        });

        const populatedTask = await Task.findById(task._id)
            .populate('assignedTo', 'name email')
            .populate('projectId', 'name');

        // Log activity
        await logActivity(req.user._id, 'TASK_CREATE', `Created task '${populatedTask.title}' in project '${populatedTask.projectId?.name || 'Unknown'}'`);

        res.status(201).json({ success: true, message: 'Task created', data: populatedTask });
    } catch (error) {
        console.error('CREATE TASK ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @route  PUT /api/tasks/:id
const updateTask = async (req, res) => {
    try {
        const { title, description, status, priority, dueDate, assignedTo } = req.body;

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        if (!task.assignedTo || task.assignedTo.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this task' });
        }

        task.title = title || task.title;
        task.description = description ?? task.description;
        task.status = status || task.status;
        task.priority = priority || task.priority;
        task.dueDate = dueDate || task.dueDate;
        task.assignedTo = assignedTo ?? task.assignedTo;

        await task.save();

        const updatedTask = await Task.findById(task._id)
            .populate('assignedTo', 'name email')
            .populate('projectId', 'name');

        // Log activity
        await logActivity(req.user._id, 'TASK_UPDATE', `Updated task '${updatedTask.title}' (Status: ${updatedTask.status}, Priority: ${updatedTask.priority})`);

        res.json({ success: true, message: 'Task updated', data: updatedTask });
    } catch (error) {
        console.error('UPDATE TASK ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @route  DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        if (!task.assignedTo || task.assignedTo.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this task' });
        }

        const taskTitle = task.title;
        await task.deleteOne();

        // Log activity
        await logActivity(req.user._id, 'TASK_DELETE', `Deleted task '${taskTitle}'`);

        res.json({ success: true, message: 'Task deleted' });
    } catch (error) {
        console.error('DELETE TASK ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };