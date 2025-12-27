export default function Navbar() {
  return (
    <nav style={{ background: '#333', color: '#fff', padding: '15px', display: 'flex', justifyContent: 'space-between' }}>
      <h2>⚛️ React + Django CRUD</h2>
      <div>
        <a href="#" style={{ color: 'yellow', textDecoration: 'none' }}>Home</a>
      </div>
    </nav>
  );
}