const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getProjectForUser, getTaskForUser, accessibleProjectIds } = require('../utils/access');

const POPULATE = [
  { path: 'project', select: 'title color' },
  { path: 'owner', select: 'name email avatar' },
  { path: 'assignee', select: 'name email avatar' },
];

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  deadline: { deadline: 1, createdAt: -1 },
  priority: { priorityRank: -1, createdAt: -1 },
  title: { title: 1 },
};

// Biriktiriladigan foydalanuvchi loyiha a'zosi ekanini tekshiradi
function checkAssignee(project, assignee) {
  if (assignee && !project.hasAccess(assignee)) {
    throw ApiError.badRequest('Mas\'ul shaxs loyiha a\'zosi bo\'lishi kerak');
  }
}

// GET /api/tasks?project=&status=&priority=&search=&sort=&deadlineFrom=&deadlineTo=
exports.getTasks = asyncHandler(async (req, res) => {
  const { project, status, priority, search, sort = 'newest', deadlineFrom, deadlineTo, assignee } = req.query;
  const filter = {};

  if (project) {
    await getProjectForUser(project, req.user._id);
    filter.project = project;
  } else {
    filter.project = { $in: await accessibleProjectIds(req.user._id) };
  }
  if (status) filter.status = { $in: String(status).split(',') };
  if (priority) filter.priority = { $in: String(priority).split(',') };
  if (assignee === 'me') filter.assignee = req.user._id;
  if (search) {
    filter.title = new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
  if (deadlineFrom || deadlineTo) {
    filter.deadline = {};
    if (deadlineFrom) filter.deadline.$gte = new Date(deadlineFrom);
    if (deadlineTo) filter.deadline.$lte = new Date(deadlineTo);
  }

  let tasks;
  if (sort === 'priority') {
    tasks = await Task.aggregate([
      { $match: filter },
      { $addFields: { priorityRank: { $indexOfArray: [['low', 'medium', 'high'], '$priority'] } } },
      { $sort: SORTS.priority },
    ]);
    tasks = await Task.populate(tasks, POPULATE);
  } else {
    tasks = await Task.find(filter).populate(POPULATE).sort(SORTS[sort] || SORTS.newest);
  }
  res.json({ success: true, count: tasks.length, tasks });
});

// GET /api/tasks/:id
exports.getTask = asyncHandler(async (req, res) => {
  const { task } = await getTaskForUser(req.params.id, req.user._id);
  await task.populate(POPULATE);
  res.json({ success: true, task });
});

// POST /api/tasks
exports.createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, deadline, project: projectId, assignee } = req.body;
  const project = await getProjectForUser(projectId, req.user._id);
  checkAssignee(project, assignee);
  const task = await Task.create({
    title, description, status, priority,
    deadline: deadline || null,
    project: project._id,
    owner: req.user._id,
    assignee: assignee || null,
  });
  await task.populate(POPULATE);
  res.status(201).json({ success: true, task });
});

// PUT /api/tasks/:id
exports.updateTask = asyncHandler(async (req, res) => {
  const { task, project } = await getTaskForUser(req.params.id, req.user._id);
  const fields = ['title', 'description', 'status', 'priority', 'deadline', 'assignee'];
  if (req.body.assignee !== undefined) checkAssignee(project, req.body.assignee);

  // Vazifani boshqa loyihaga ko'chirish — u loyihaga ham huquq kerak
  if (req.body.project && String(req.body.project) !== String(task.project)) {
    await getProjectForUser(req.body.project, req.user._id);
    task.project = req.body.project;
  }
  fields.forEach((f) => {
    if (req.body[f] !== undefined) task[f] = req.body[f] === '' ? null : req.body[f];
  });
  await task.save();
  await task.populate(POPULATE);
  res.json({ success: true, task });
});

// PATCH /api/tasks/:id/status  { status }  — Kanban drag & drop uchun
exports.updateStatus = asyncHandler(async (req, res) => {
  const { task } = await getTaskForUser(req.params.id, req.user._id);
  task.status = req.body.status;
  await task.save();
  await task.populate(POPULATE);
  res.json({ success: true, task });
});

// DELETE /api/tasks/:id  (yaratuvchi yoki loyiha egasi)
exports.deleteTask = asyncHandler(async (req, res) => {
  const { task, project } = await getTaskForUser(req.params.id, req.user._id);
  if (String(task.owner) !== String(req.user._id) && !project.isOwner(req.user._id)) {
    throw ApiError.forbidden('Vazifani faqat uning muallifi yoki loyiha egasi o\'chira oladi');
  }
  await task.deleteOne();
  res.json({ success: true, message: 'Vazifa o\'chirildi' });
});
