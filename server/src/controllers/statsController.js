const Task = require('../models/Task');
const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');
const { accessibleProjectIds } = require('../utils/access');

const DAY = 24 * 60 * 60 * 1000;

// GET /api/stats — dashboard statistikasi
exports.getStats = asyncHandler(async (req, res) => {
  const projectIds = await accessibleProjectIds(req.user._id);
  const match = { project: { $in: projectIds } };
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [byStatus, byPriority, overdue, dueSoon, ownedProjects, perProject, last7] = await Promise.all([
    Task.aggregate([{ $match: match }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    Task.aggregate([{ $match: match }, { $group: { _id: '$priority', n: { $sum: 1 } } }]),
    Task.countDocuments({ ...match, status: { $ne: 'done' }, deadline: { $lt: now } }),
    Task.countDocuments({ ...match, status: { $ne: 'done' }, deadline: { $gte: now, $lte: new Date(now.getTime() + 3 * DAY) } }),
    Project.countDocuments({ owner: req.user._id }),
    Task.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$project',
          total: { $sum: 1 },
          done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
        },
      },
      { $lookup: { from: 'projects', localField: '_id', foreignField: '_id', as: 'p' } },
      { $unwind: '$p' },
      { $project: { _id: 1, title: '$p.title', color: '$p.color', total: 1, done: 1 } },
      { $sort: { total: -1 } },
      { $limit: 8 },
    ]),
    Task.aggregate([
      { $match: { ...match, createdAt: { $gte: new Date(startOfToday.getTime() - 6 * DAY) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, n: { $sum: 1 } } },
    ]),
  ]);

  const status = { todo: 0, in_progress: 0, done: 0 };
  byStatus.forEach((s) => { status[s._id] = s.n; });
  const priority = { low: 0, medium: 0, high: 0 };
  byPriority.forEach((p) => { priority[p._id] = p.n; });
  const total = status.todo + status.in_progress + status.done;

  const created = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfToday.getTime() - (6 - i) * DAY);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { date: key, count: last7.find((x) => x._id === key)?.n || 0 };
  });

  res.json({
    success: true,
    stats: {
      projects: { total: projectIds.length, owned: ownedProjects, shared: projectIds.length - ownedProjects },
      tasks: { total, ...status, overdue, dueSoon, completionRate: total ? Math.round((status.done / total) * 100) : 0 },
      priority,
      perProject,
      created,
    },
  });
});

// GET /api/notifications — muddati yaqinlashgan (3 kun) va o'tib ketgan vazifalar
exports.getNotifications = asyncHandler(async (req, res) => {
  const projectIds = await accessibleProjectIds(req.user._id);
  const now = new Date();
  const tasks = await Task.find({
    project: { $in: projectIds },
    status: { $ne: 'done' },
    deadline: { $ne: null, $lte: new Date(now.getTime() + 3 * DAY) },
  })
    .populate('project', 'title color')
    .sort({ deadline: 1 })
    .limit(30);

  const notifications = tasks.map((t) => ({
    _id: t._id,
    task: { _id: t._id, title: t.title, priority: t.priority, status: t.status },
    project: t.project,
    deadline: t.deadline,
    type: t.deadline < now ? 'overdue' : 'due_soon',
  }));
  res.json({ success: true, count: notifications.length, notifications });
});
