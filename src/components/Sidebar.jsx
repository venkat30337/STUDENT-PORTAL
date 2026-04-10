export default function Sidebar({ page, setPage, onLogout }) {
  const menu = ["courses", "timetable", "attendance", "marks"];

  return (
    <div style={{ width: 230, background: "#111827", color: "#fff", minHeight: "100vh" }}>
      <h4 className="text-center py-3 border-bottom">Student Panel</h4>
      {menu.map(m => (
        <div key={m}
          onClick={() => setPage(m)}
          style={{ padding: "12px 20px", cursor: "pointer",
            background: page === m ? "#1f2933" : "transparent" }}>
          {m.toUpperCase()}
        </div>
      ))}
      <div onClick={onLogout} style={{ padding: "12px 20px", cursor: "pointer" }}>LOGOUT</div>
    </div>
  );
}