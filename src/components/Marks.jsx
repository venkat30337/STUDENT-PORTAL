export default function Marks({ marks, courses, registered }) {
  return (
    <table className="table table-bordered">
      <thead className="table-dark">
        <tr><th>Course</th><th>Mid-1</th><th>Mid-2</th><th>Assignment</th><th>Total</th></tr>
      </thead>
      <tbody>
        {marks
          .filter(m => registered.some(id => courses.find(c => c.id === id)?.name === m.course))
          .map(m => (
            <tr key={m.course}>
              <td>{m.course}</td>
              <td>{m.m1}</td>
              <td>{m.m2}</td>
              <td>{m.as}</td>
              <td>{m.m1 + m.m2 + m.as}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}