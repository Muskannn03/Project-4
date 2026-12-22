import { useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStudents } from '../hooks/useStudents';
import { studentService } from '../services/studentService';
import StudentTable from '../components/StudentTable';
import { TableSkeleton } from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Students() {
  const {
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
    refetch,
  } = useStudents({ initialPage: 1, limit: 10 });

  const [studentToDelete, setStudentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    setDeleting(true);
    try {
      await studentService.remove(studentToDelete.id);
      toast.success(
        `Deleted ${studentToDelete.firstName} ${studentToDelete.lastName}`
      );
      setStudentToDelete(null);
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to delete student.');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (student) => {
    const nextStatus = student.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await studentService.patch(student.id, { status: nextStatus });
      toast.success(`Status updated to ${nextStatus}`);
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          All Students
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Search, filter, and manage student records.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name, email, or course..."
            className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => handleStatusChange(e.target.value)}
          aria-label="Filter by status"
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <ErrorMessage
          title="Could not load students"
          message={error}
          onRetry={refetch}
        />
      ) : (
        <>
          <StudentTable
            students={students}
            onDeleteClick={setStudentToDelete}
            onToggleStatus={handleToggleStatus}
          />

          {/* Pagination */}
          {pagination.total > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm text-slate-600 sm:flex-row">
              <p>
                Showing page{' '}
                <span className="font-semibold text-slate-900">
                  {pagination.page}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-slate-900">
                  {pagination.totalPages}
                </span>{' '}
                ({pagination.total} total)
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(studentToDelete)}
        title="Delete Student"
        message={
          studentToDelete
            ? `Are you sure you want to delete ${studentToDelete.firstName} ${studentToDelete.lastName}? This action cannot be undone.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentToDelete(null)}
      />
    </div>
  );
}
