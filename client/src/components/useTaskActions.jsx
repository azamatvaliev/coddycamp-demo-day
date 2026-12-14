import { useState } from 'react';
import toast from 'react-hot-toast';
import { errorMessage, fieldErrors, taskApi } from '../api/client';
import { ConfirmDialog, Modal } from './ui';
import TaskForm from './TaskForm';
import { useT } from '../i18n/LangContext';

// Vazifa yaratish/tahrirlash/o'chirish modal oynalari — bir nechta sahifada qayta ishlatiladi
export default function useTaskActions({ projects, onChange, defaultProject }) {
  const { t } = useT();
  const [editing, setEditing] = useState(null); // { task?, defaults }
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const close = () => { setEditing(null); setServerErrors({}); };

  const submit = async (data) => {
    try {
      const saved = editing.task ? await taskApi.update(editing.task._id, data) : await taskApi.create(data);
      toast.success(editing.task ? t('task.updated') : t('task.created'));
      close();
      onChange?.(saved, editing.task ? 'update' : 'create');
    } catch (err) {
      setServerErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await taskApi.remove(deleting._id);
      toast.success(t('task.deleted'));
      onChange?.(deleting, 'delete');
      setDeleting(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // Optimistik yangilash: avval UI, keyin API; xato bo'lsa qaytariladi
  const changeStatus = async (task, status) => {
    if (task.status === status) return;
    onChange?.({ ...task, status }, 'status');
    try {
      const saved = await taskApi.setStatus(task._id, status);
      onChange?.(saved, 'status');
    } catch (err) {
      toast.error(errorMessage(err));
      onChange?.(task, 'status');
    }
  };

  const modals = (
    <>
      {editing && (
        <Modal title={editing.task ? t('task.editTitle') : t('task.new')} onClose={close}>
          <TaskForm
            task={editing.task}
            projects={projects}
            defaultProject={editing.defaults?.project || defaultProject}
            defaultStatus={editing.defaults?.status}
            defaultDeadline={editing.defaults?.deadline}
            serverErrors={serverErrors}
            onSubmit={submit}
            onCancel={close}
          />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          title={t('task.deleteTitle')}
          text={t('task.deleteText', { t: deleting.title })}
          busy={busy}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );

  return {
    openCreate: (defaults) => setEditing({ defaults }),
    openEdit: (task) => setEditing({ task }),
    askDelete: setDeleting,
    changeStatus,
    modals,
  };
}
