import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  BookOpen,
  Calendar,
  Pencil,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { studentService } from '../services/studentService';
import { LoadingSpinner } from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmDialog from '../components/ConfirmDialog';

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadStudent = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await studentService.getById(id, { signal });
        setStudent(res.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load student details.');
        }
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadStudent(controller.signal);
    return () => controller.abort();
  }, [loadStudent]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await studentService.remove(id);
      toast.success('Student deleted successfully.');
      navigate('/students');
    } catch (err) {
      toast.error(err.message || 'Failed to delete student.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading student details..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        title="Student not found"
        message={error}
        onRetry={() => loadStudent()}
      />
    );
  }

  const initials = `${student.firstName?.[0] || ''}${
    student.lastName?.[0] || ''
  }`.toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/students"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Students
      </Link>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-50/60 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white">
              {initials}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {student.firstName} {student.lastName}
              </h2>
              <span
                className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  student.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
                    : 'bg-slate-100 text-slate-600 ring-1 ring-slate-500/20'
                }`}
              >
                {student.status}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to={`/students/${student.id}/edit`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => setShowDeleteDialog(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 text-slate-400" />
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Email Address
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {student.email}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-5 w-5 text-slate-400" />
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Phone Number
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {student.phone}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <BookOpen className="mt-0.5 h-5 w-5 text-slate-400" />
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Course
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {student.course}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-5 w-5 text-slate-400" />
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Enrollment Date
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {student.enrollmentDate
                  ? new Date(student.enrollmentDate).toLocaleDateString()
                  : '—'}
              </dd>
            </div>
          </div>
        </dl>
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete Student"
        message={`Are you sure you want to delete ${student.firstName} ${student.lastName}? This action cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
