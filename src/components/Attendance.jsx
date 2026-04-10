export default function Attendance({ attendance }) {
  return (
    <table className="table table-bordered">
      <thead className="table-dark">
        <tr><th>Course</th><th>Total</th><th>Attended</th><th>%</th></tr>
      </thead>
      <tbody>
        {attendance.map(a => (
          <tr key={a.course}>
            <td>{a.course}</td>
            <td>{a.total}</td>
            <td>{a.attended}</td>
            <td>{((a.attended / a.total) * 100).toFixed(1)}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}