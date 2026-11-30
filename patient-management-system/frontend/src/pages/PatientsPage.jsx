import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addPatient, clearSaveError, deletePatient, fetchPatientById, fetchPatients, updatePatient,
} from '../features/patients/patientsSlice';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import PatientForm from '../components/patients/PatientForm';
import PatientDetails from '../components/patients/PatientDetails';
import { formatDate } from '../utils/format';

export default function PatientsPage() {
  const dispatch = useDispatch();
  const { items, selected, loading, saving, error, saveError } = useSelector((s) => s.patients);

  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('');
  const [modal, setModal] = useState(null); // { type: 'form' | 'view' | 'delete', patient? }

  // search + filter are done on the backend; debounce typing
  useEffect(() => {
    const t = setTimeout(() => {
      dispatch(fetchPatients({ search: search.trim() || undefined, gender: gender || undefined }));
    }, 400);
    return () => clearTimeout(t);
  }, [search, gender, dispatch]);

  const refresh = () =>
    dispatch(fetchPatients({ search: search.trim() || undefined, gender: gender || undefined }));

  const openModal = (type, patient = null) => {
    dispatch(clearSaveError());
    setModal({ type, patient });
    if (type === 'view') dispatch(fetchPatientById(patient.id));
  };
  const closeModal = () => setModal(null);

  const handleSave = async (data) => {
    const action = modal.patient
      ? updatePatient({ id: modal.patient.id, data })
      : addPatient(data);
    const res = await dispatch(action);
    if (res.meta.requestStatus === 'fulfilled') {
      closeModal();
      refresh(); // refresh UI after success
    }
  };

  const handleDelete = async () => {
    const res = await dispatch(deletePatient(modal.patient.id));
    if (res.meta.requestStatus === 'fulfilled') {
      closeModal();
      refresh();
    }
  };

  return (
    <>
      <div className="between">
        <h1>Patients</h1>
        <button className="btn" onClick={() => openModal('form')}>+ Add Patient</button>
      </div>

      <div className="card filters">
        <input
          placeholder="Search by patient name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={gender} onChange={(e) => setGender(e.target.value)}>
          <option value="">All Genders</option>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>
      </div>

      <ErrorMessage message={error} />
      {loading && !modal ? (
        <Loader />
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Age</th><th>Gender</th><th>Phone</th>
                <th>Email</th><th>Created</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td><td>{p.name}</td><td>{p.age}</td><td>{p.gender}</td>
                  <td>{p.phone}</td><td>{p.email}</td><td>{formatDate(p.createdAt)}</td>
                  <td className="row-actions">
                    <button className="btn btn-sm btn-outline" onClick={() => openModal('view', p)}>View</button>
                    <button className="btn btn-sm" onClick={() => openModal('form', p)}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => openModal('delete', p)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!items.length && (
                <tr><td colSpan="8" className="center muted">No patients found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {modal?.type === 'form' && (
        <Modal title={modal.patient ? 'Edit Patient' : 'Add Patient'} onClose={closeModal}>
          <PatientForm
            patient={modal.patient}
            onSubmit={handleSave}
            onCancel={closeModal}
            saving={saving}
            error={saveError}
          />
        </Modal>
      )}

      {modal?.type === 'view' && (
        <Modal title="Patient Details" onClose={closeModal}>
          <PatientDetails patient={selected} loading={loading} />
        </Modal>
      )}

      {modal?.type === 'delete' && (
        <ConfirmModal
          message={`Are you sure you want to delete ${modal.patient.name}? Their bills will also be deleted.`}
          onConfirm={handleDelete}
          onCancel={closeModal}
          loading={saving}
          error={saveError}
        />
      )}
    </>
  );
}