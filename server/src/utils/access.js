const mongoose = require('mongoose');
const Project = require('../models/Project');
const Task = require('../models/Task');
const ApiError = require('./ApiError');

function assertId(id, label = 'ID') {
  if (!mongoose.isValidObjectId(id)) throw ApiError.badRequest(`Noto'g'ri ${label}`);
}

// Loyihani yuklaydi va foydalanuvchi huquqini tekshiradi
async function getProjectForUser(projectId, userId, { ownerOnly = false } = {}) {
  assertId(projectId, 'loyiha ID');
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Loyiha topilmadi');
  if (!project.hasAccess(userId)) throw ApiError.forbidden('Bu loyihaga kirish huquqingiz yo\'q');
  if (ownerOnly && !project.isOwner(userId)) throw ApiError.forbidden('Faqat loyiha egasi bu amalni bajara oladi');
  return project;
}

// Vazifani yuklaydi; huquq uning loyihasi orqali tekshiriladi
async function getTaskForUser(taskId, userId) {
  assertId(taskId, 'vazifa ID');
  const task = await Task.findById(taskId);
  if (!task) throw ApiError.notFound('Vazifa topilmadi');
  const project = await getProjectForUser(task.project, userId);
  return { task, project };
}

async function accessibleProjectIds(userId) {
  const projects = await Project.find(Project.accessFilter(userId)).select('_id');
  return projects.map((p) => p._id);
}

module.exports = { assertId, getProjectForUser, getTaskForUser, accessibleProjectIds };
