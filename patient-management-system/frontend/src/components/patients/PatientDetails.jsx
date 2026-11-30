import Loader from '../Loader';
import { formatDate } from '../../utils/format';

export default function PatientDetails({ patient, loading }) {
  if (loading || !patient) return <Loader />;
  const rows = [
    ['Patient ID', patient.id],
    ['Name', patient.name],
    ['Age', patient.age],
    ['Gender', patient.gender],
    ['Phone', patient.phone],
    ['Email', patient.email],
    ['Address', patient.address],
    ['Created', formatDate(patient.createdAt)],
    ['Last Updated', formatDate(patient.updatedAt)],
  ];
  return (
    <table className="details">
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}><th>{k}</th><td>{v}</td></tr>
        ))}
      </tbody>
    </table>
  );
}