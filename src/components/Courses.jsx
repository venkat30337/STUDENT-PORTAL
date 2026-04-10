export default function Courses({ courses, registered, setRegistered }) {
  return (
    <table className="table table-bordered">
      <thead className="table-dark">
        <tr><th>Course</th><th>Day</th><th>Time</th><th>Action</th></tr>
      </thead>
      <tbody>
        {courses.map(c => (
          <tr key={c.id}>
            <td>{c.name}</td><td>{c.day}</td><td>{c.time}</td>
            <td>
              {registered.includes(c.id) ? (
                <button className="btn btn-danger btn-sm"
                  onClick={() => setRegistered(registered.filter(id => id !== c.id))}>
                  De-Register
                </button>
              ) : (
                <button className="btn btn-success btn-sm"
                  onClick={() => setRegistered([...registered, c.id])}>
                  Register
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}