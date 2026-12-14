import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage, taskApi } from '../api/client';

// Vazifalarni filtrlar bilan yuklash (qidiruv uchun debounce)
export default function useTasks(params, { debounce = 300 } = {}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const key = JSON.stringify(params);
  const reqId = useRef(0);

  const load = useCallback(async () => {
    const id = ++reqId.current;
    setLoading(true);
    setError('');
    try {
      const data = await taskApi.list(JSON.parse(key));
      if (id === reqId.current) setTasks(data);
    } catch (err) {
      if (id === reqId.current) setError(errorMessage(err));
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    const t = setTimeout(load, debounce);
    return () => clearTimeout(t);
  }, [load, debounce]);

  // Lokal holatni yangilash (optimistik)
  const apply = useCallback((task, action) => {
    setTasks((list) => {
      if (action === 'delete') return list.filter((t) => t._id !== task._id);
      if (action === 'create') return [task, ...list];
      return list.map((t) => (t._id === task._id ? task : t));
    });
  }, []);

  return { tasks, setTasks, loading, error, reload: load, apply };
}
