import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <>
      <header className="navbar">
        <h2>🏥 PMS</h2>
        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/patients">Patients</NavLink>
          <NavLink to="/billing">Billing</NavLink>
        </nav>
        <div className="nav-right">
          <span>{user?.name}</span>
          <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}