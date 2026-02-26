export default function Login({ onLogin }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center",
      background: "linear-gradient(120deg,#667eea,#764ba2)" }}>
      <div className="card p-4" style={{ width: 350 }}>
        <h3 className="text-center">Student Login</h3>
        <input className="form-control mb-3" placeholder="Email" />
        <input type="password" className="form-control mb-3" placeholder="Password" />
        <button className="btn btn-primary w-100" onClick={onLogin}>Login</button>
      </div>
    </div>
  );
}