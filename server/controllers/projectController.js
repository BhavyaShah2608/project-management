const Project = require('../models/Project');
const { logActivity } = require('../config/socket');

// @route  GET /api/projects
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({})
            .sort({ createdAt: -1 });

        res.json({ success: true, count: projects.length, data: projects });
    } catch (error) {
        console.error('GET PROJECTS ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @route  POST /api/projects
const createProject = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: 'Project name is required' });
        }

        const project = await Project.create({
            name,
            description,
            createdBy: req.user._id,
        });

        // Log activity
        await logActivity(req.user._id, 'PROJECT_CREATE', `Created project '${project.name}'`);

        res.status(201).json({ success: true, message: 'Project created', data: project });
    } catch (error) {
        console.error('CREATE PROJECT ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @route  PUT /api/projects/:id
const updateProject = async (req, res) => {
    try {
        const { name, description } = req.body;

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        if (project.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this project' });
        }

        project.name = name || project.name;
        project.description = description ?? project.description;
        await project.save();

        // Log activity
        await logActivity(req.user._id, 'PROJECT_UPDATE', `Updated project '${project.name}'`);

        res.json({ success: true, message: 'Project updated', data: project });
    } catch (error) {
        console.error('UPDATE PROJECT ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @route  DELETE /api/projects/:id
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        if (project.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this project' });
        }

        const projectName = project.name;
        await project.deleteOne();

        // Log activity
        await logActivity(req.user._id, 'PROJECT_DELETE', `Deleted project '${projectName}'`);

        res.json({ success: true, message: 'Project deleted' });
    } catch (error) {
        console.error('DELETE PROJECT ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getProjects, createProject, updateProject, deleteProject };