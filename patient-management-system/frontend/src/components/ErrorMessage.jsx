export default function ErrorMessage({ message, type = 'error' }) {
  if (!message) return null;
  return <div className={`alert alert-${type}`}>{message}</div>;
}