const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateLogin = ({ email, password }) => {
  const e = {};
  if (!email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(email)) e.email = 'Invalid email';
  if (!password) e.password = 'Password is required';
  return e;
};

export const validateRegister = ({ name, email, password, confirm }) => {
  const e = {};
  if (!name.trim()) e.name = 'Name is required';
  if (!email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(email)) e.email = 'Invalid email';
  if (password.length < 6) e.password = 'Password must be at least 6 characters';
  if (confirm !== password) e.confirm = 'Passwords do not match';
  return e;
};

export const validatePatient = (f) => {
  const e = {};
  if (!f.name.trim()) e.name = 'Name is required';
  if (f.age === '') e.age = 'Age is required';
  else if (!Number.isInteger(Number(f.age)) || Number(f.age) < 0 || Number(f.age) > 120)
    e.age = 'Enter a valid age (0-120)';
  if (!f.gender) e.gender = 'Gender is required';
  if (!/^\d{10}$/.test(f.phone)) e.phone = 'Phone must be 10 digits';
  if (!f.email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(f.email)) e.email = 'Invalid email';
  if (!f.address.trim()) e.address = 'Address is required';
  return e;
};

export const validateBill = (f) => {
  const e = {};
  if (!f.patientId) e.patientId = 'Select a patient';
  if (!f.description.trim()) e.description = 'Description is required';
  if (f.amount === '' || Number(f.amount) <= 0) e.amount = 'Amount must be greater than 0';
  if (f.tax === '' || Number(f.tax) < 0) e.tax = 'Tax cannot be negative';
  return e;
};