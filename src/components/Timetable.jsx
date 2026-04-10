export default function Timetable({ courses, registered }) {
  return (
    <table className="table table-bordered">
      <thead className="table-dark">
        <tr><th>Day</th><th>Course</th><th>Time</th></tr>
      </thead>
      <tbody>
        {courses.filter(c => registered.includes(c.id)).map(c => (
          <tr key={c.id}>
            <td>{c.day}</td><td>{c.name}</td><td>{c.time}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}