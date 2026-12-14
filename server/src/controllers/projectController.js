const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getProjectForUser, assertId } = require('../utils/access');

const POPULATE = [
  { path: 'owner', select: 'name email avatar' },
  { path: 'members', select: 'name email avatar' },
];

// Har bir loyihaga vazifalar statistikasini qo'shadi
async function withTaskCounts(projects) {
  const ids = projects.map((p) => p._id);
  const counts = await Task.aggregate([
    { $match: { project: { $in: ids } } },
    { $group: { _id: { project: '$project', status: '$status' }, n: { $sum: 1 } } },
  ]);
  return projects.map((p) => {
    const obj = p.toObject();
    const mine = counts.filter((c) => String(c._id.project) === String(p._id));
    const by = Object.fromEntries(mine.map((c) => [c._id.status, c.n]));
    obj.taskCounts = {
      total: mine.reduce((s, c) => s + c.n, 0),
      todo: by.todo || 0,
      in_progress: by.in_progress || 0,
      done: by.done || 0,
    };
    return obj;
  });
}

// GET /api/projects?search=
exports.getProjects = asyncHandler(async (req, res) => {
  const filter = Project.accessFilter(req.user._id);
  if (req.query.search) {
    const rx = new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.title = rx;
  }
  const projects = await Project.find(filter).populate(POPULATE).sort({ createdAt: -1 });
  res.json({ success: true, projects: await withTaskCounts(projects) });
});

// GET /api/projects/:id
exports.getProject = asyncHandler(async (req, res) => {
  const project = await getProjectForUser(req.params.id, req.user._id);
  await project.populate(POPULATE);
  const [withCounts] = await withTaskCounts([project]);
  res.json({ success: true, project: withCounts });
});

// POST /api/projects
exports.createProject = asyncHandler(async (req, res) => {
  const { title, description, color } = req.body;
  const project = await Project.create({ title, description, color, owner: req.user._id });
  await project.populate(POPULATE);
  const [withCounts] = await withTaskCounts([project]);
  res.status(201).json({ success: true, project: withCounts });
});

// PUT /api/projects/:id  (faqat egasi)
exports.updateProject = asyncHandler(async (req, res) => {
  const project = await getProjectForUser(req.params.id, req.user._id, { ownerOnly: true });
  ['title', 'description', 'color'].forEach((f) => {
    if (req.body[f] !== undefined) project[f] = req.body[f];
  });
  await project.save();
  await project.populate(POPULATE);
  const [withCounts] = await withTaskCounts([project]);
  res.json({ success: true, project: withCounts });
});

// DELETE /api/projects/:id  (faqat egasi; vazifalari ham o'chadi)
exports.deleteProject = asyncHandler(async (req, res) => {
  const project = await getProjectForUser(req.params.id, req.user._id, { ownerOnly: true });
  const { deletedCount } = await Task.deleteMany({ project: project._id });
  await project.deleteOne();
  res.json({ success: true, message: 'Loyiha o\'chirildi', deletedTasks: deletedCount });
});

// POST /api/projects/:id/members  { email }  (faqat egasi)
exports.addMember = asyncHandler(async (req, res) => {
  const project = await getProjectForUser(req.params.id, req.user._id, { ownerOnly: true });
  const user = await User.findOne({ email: req.body.email });
  if (!user) throw ApiError.notFound('Bu email bilan foydalanuvchi topilmadi');
  if (project.isOwner(user._id)) throw ApiError.badRequest('Loyiha egasini a\'zo sifatida qo\'shib bo\'lmaydi');
  if (project.members.some((m) => String(m) === String(user._id))) {
    throw ApiError.conflict('Foydalanuvchi allaqachon loyiha a\'zosi');
  }
  project.members.push(user._id);
  await project.save();
  await project.populate(POPULATE);
  res.json({ success: true, project });
});

// DELETE /api/projects/:id/members/:userId  (egasi yoki a'zoning o'zi — loyihadan chiqish)
exports.removeMember = asyncHandler(async (req, res) => {
  assertId(req.params.userId, 'foydalanuvchi ID');
  const project = await getProjectForUser(req.params.id, req.user._id);
  const isSelf = String(req.params.userId) === String(req.user._id);
  if (!project.isOwner(req.user._id) && !isSelf) throw ApiError.forbidden('Faqat loyiha egasi a\'zolarni o\'chira oladi');
  project.members = project.members.filter((m) => String(m) !== String(req.params.userId));
  await project.save();
  // A'zoga biriktirilgan vazifalarni bo'shatish
  await Task.updateMany({ project: project._id, assignee: req.params.userId }, { assignee: null });
  await project.populate(POPULATE);
  res.json({ success: true, project });
});
