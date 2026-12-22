import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { studentService } from '../services/studentService';
import StudentForm from '../components/StudentForm';
import { LoadingSpinner } from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState(null);

  const loadStudent = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await studentService.getById(id, { signal });
        setStudent(res.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load student.');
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

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerErrors(null);
    try {
      await studentService.update(id, formData);
      toast.success('Student updated successfully!');
      navigate(`/students/${id}`);
    } catch (err) {
      if (err.errors) {
        setServerErrors(err.errors);
      }
      toast.error(err.message || 'Failed to update student.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading student record..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        title="Unable to load student"
        message={error}
        onRetry={() => loadStudent()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Edit Student
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Update details for {student?.firstName} {student?.lastName}.
        </p>
      </div>

      <StudentForm
        initialValues={student}
        submitting={submitting}
        serverErrors={serverErrors}
        submitLabel="Update Student"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/students/${id}`)}
      />
    </div>
  );
}
