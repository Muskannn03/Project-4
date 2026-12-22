import { useState, useEffect, useCallback } from 'react';
import { studentService } from '../services/studentService';

export function useStudents({ initialPage = 1, limit = 10 } = {}) {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    page: initialPage,
    limit,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStudents = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await studentService.getAll({
          page,
          limit,
          search,
          status: statusFilter,
          signal,
        });
        setStudents(res.data || []);
        setPagination(
          res.pagination || { page, limit, total: 0, totalPages: 1 }
        );
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load students.');
        }
      } finally {
        setLoading(false);
      }
    },
    [page, limit, search, statusFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchStudents(controller.signal);
    return () => controller.abort();
  }, [fetchStudents]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  return {
    students,
    pagination,
    search,
    statusFilter,
    page,
    loading,
    error,
    setPage,
    handleSearchChange,
    handleStatusChange,
    refetch: () => fetchStudents(),
  };
}
