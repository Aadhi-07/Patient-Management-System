import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboard } from '../features/dashboard/dashboardSlice';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { formatCurrency, formatDate } from '../utils/format';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { stats, loading, error } = useSelector((s) => s.dashboard);

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  if (loading && !stats) return <Loader />;

  return (
    <>
      <h1>Dashboard</h1>
      <ErrorMessage message={error} />
      {stats && (
        <>
          <div className="grid">
            <div className="card stat"><span>Total Patients</span><h2>{stats.totalPatients}</h2></div>
            <div className="card stat"><span>Total Bills</span><h2>{stats.totalBills}</h2></div>
            <div className="card stat"><span>Total Paid</span><h2>{formatCurrency(stats.totalPaid)}</h2></div>
            <div className="card stat"><span>Total Pending</span><h2>{formatCurrency(stats.totalPending)}</h2></div>
          </div>

          <div className="card">
            <div className="between">
              <h3>Recently Added Patients</h3>
              <div className="actions">
                <Link className="btn" to="/patients">Manage Patients</Link>
                <Link className="btn btn-outline" to="/billing">Go to Billing</Link>
              </div>
            </div>
            {stats.recentPatients.length ? (
              <table>
                <thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Added</th></tr></thead>
                <tbody>
                  {stats.recentPatients.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td><td>{p.name}</td><td>{p.phone}</td><td>{formatDate(p.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="muted">No patients yet.</p>
            )}
          </div>
        </>
      )}
    </>
  );
}