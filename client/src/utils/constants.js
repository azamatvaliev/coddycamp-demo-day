import { tr } from '../i18n/LangContext';

export const STATUS_VALUES = ['todo', 'in_progress', 'done'];
export const PRIORITY_VALUES = ['high', 'medium', 'low'];
export const ROLE_VALUES = ['shipper', 'carrier', 'forwarder', 'manager'];
export const PROJECT_COLORS = ['#1f5fbf', '#e8590c', '#2f9e44', '#7048e8', '#d6336c', '#0c8599', '#f59f00', '#495057'];
export const SHORT = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };

export const statusLabel = (v) => tr(`status.${v}`);
export const priorityLabel = (v) => tr(`priority.${v}`);
export const roleLabel = (v) => tr(`roles.${v}`);
