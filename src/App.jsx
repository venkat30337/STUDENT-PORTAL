import React, { useState, useMemo, useEffect } from 'react'

const API = 'http://localhost:4000/api'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [page, setPage] = useState('courses')
  const [courses, setCourses] = useState([])
  const [attendance, setAttendance] = useState([])
  const [marks, setMarks] = useState([])
  const [registered, setRegistered] = useState([])
  const [token, setToken] = useState(null)
  const [role, setRole] = useState('student')

  useEffect(() => {
    fetchCourses()
    fetchAttendance()
    fetchMarks()
    fetchRegistered()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function api(path, opts = {}) {
    const headers = opts.headers || {}
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch(API + path, { headers: { 'Content-Type': 'application/json', ...headers }, ...opts })
    return res.json()
  }

  async function fetchCourses() {
    const data = await (await fetch(API + '/courses')).json()
    setCourses(data || [])
  }

  async function fetchAttendance() {
    const data = await (await fetch(API + '/attendance')).json()
    setAttendance(data || [])
  }

  async function fetchMarks() {
    const data = await (await fetch(API + '/marks')).json()
    setMarks(data || [])
  }

  async function fetchRegistered() {
    const data = await (await fetch(API + '/registered')).json()
    setRegistered(data || [])
  }

  const registeredNames = useMemo(() => courses.filter((c) => registered.includes(c.id)).map((c) => c.name), [courses, registered])

  const login = async (user, password) => {
    const res = await fetch(API + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user, password })
    })
    const data = await res.json()
    if (data && data.ok) {
      setToken(data.token)
      setRole(data.role || 'student')
      setLoggedIn(true)
      // refresh data with token for admin if needed
      await fetchCourses()
      await fetchAttendance()
      await fetchMarks()
      await fetchRegistered()
    }
  }

  const logout = () => window.location.reload()

  // student actions
  const registerCourse = async (id) => {
    await api('/register', { method: 'POST', body: JSON.stringify({ id }) })
    await fetchRegistered()
  }

  const deregisterCourse = async (id) => {
    await api('/deregister', { method: 'POST', body: JSON.stringify({ id }) })
    await fetchRegistered()
  }

  // admin actions
  const adminAddCourse = async ({ name, day, time }) => {
    await api('/admin/course', { method: 'POST', body: JSON.stringify({ name, day, time }) })
    await fetchCourses()
  }

  const adminDeleteCourse = async (id) => {
    await api('/admin/course/' + id, { method: 'DELETE' })
    await fetchCourses()
    await fetchRegistered()
  }

  const adminUpsertAttendance = async (entry) => {
    await api('/admin/attendance', { method: 'POST', body: JSON.stringify(entry) })
    await fetchAttendance()
  }

  const adminUpsertMarks = async (entry) => {
    await api('/admin/marks', { method: 'POST', body: JSON.stringify(entry) })
    await fetchMarks()
  }

  const adminClearRegistered = async () => {
    await api('/admin/registered/clear', { method: 'POST' })
    await fetchRegistered()
  }

  // local UI state for login fields
  const [userField, setUserField] = useState('')
  const [passField, setPassField] = useState('')

  return (
    <div>
      {!loggedIn ? (
        <div className="login-bg">
          <div className="card login-card p-4">
            <h3 className="text-center mb-3">Login</h3>
            <form onSubmit={(e) => { e.preventDefault(); login(userField, passField); }}>
              <input className="form-control mb-3" placeholder="Username" value={userField} onChange={(e) => setUserField(e.target.value)} />
              <input type="password" className="form-control mb-3" placeholder="Password" value={passField} onChange={(e) => setPassField(e.target.value)} />
              <button type="submit" className="btn btn-primary w-100">Login</button>
            </form>
            <div className="mt-3 small text-muted">Use <strong>admin/admin</strong> for admin panel.</div>
          </div>
        </div>
      ) : (
        <div id="app-root">
          <aside className="sidebar">
            <div style={{ padding: 15, borderBottom: '1px solid #333' }}>
              <button className="btn btn-sm btn-danger w-100" onClick={logout}>
                Logout
              </button>
            </div>
            <h4>{role === 'admin' ? 'Admin Panel' : 'Student Panel'}</h4>
            {role !== 'admin' && (
              <>
                <a href="#" className={page === 'courses' ? 'active' : ''} onClick={() => setPage('courses')}>
                  Courses
                </a>
                <a href="#" className={page === 'timetable' ? 'active' : ''} onClick={() => setPage('timetable')}>
                  Timetable
                </a>
                <a href="#" className={page === 'attendance' ? 'active' : ''} onClick={() => setPage('attendance')}>
                  Attendance
                </a>
                <a href="#" className={page === 'marks' ? 'active' : ''} onClick={() => setPage('marks')}>
                  Marks
                </a>
              </>
            )}
            {role === 'admin' && (
              <>
                <a href="#" className={page === 'manageCourses' ? 'active' : ''} onClick={() => setPage('manageCourses')}>
                  Manage Courses
                </a>
                <a href="#" className={page === 'manageAttendance' ? 'active' : ''} onClick={() => setPage('manageAttendance')}>
                  Manage Attendance
                </a>
                <a href="#" className={page === 'manageMarks' ? 'active' : ''} onClick={() => setPage('manageMarks')}>
                  Manage Marks
                </a>
                <a href="#" className={page === 'registered' ? 'active' : ''} onClick={() => setPage('registered')}>
                  Registered
                </a>
              </>
            )}
          </aside>

          <main className="content">
            {role !== 'admin' && page === 'courses' && (
              <section>
                <h3>Courses Registration</h3>
                <table className="table table-bordered mt-3">
                  <thead className="table-dark">
                    <tr>
                      <th>Course</th>
                      <th>Day</th>
                      <th>Time</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((c) => (
                      <tr key={c.id}>
                        <td>{c.name}</td>
                        <td>{c.day}</td>
                        <td>{c.time}</td>
                        <td>
                          {registered.includes(c.id) ? (
                            <button className="btn btn-sm btn-danger" onClick={() => deregisterCourse(c.id)}>
                              De-Register
                            </button>
                          ) : (
                            <button className="btn btn-sm btn-success" onClick={() => registerCourse(c.id)}>
                              Register
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {role !== 'admin' && page === 'timetable' && (
              <section>
                <h3>Weekly Timetable</h3>
                <table className="table table-bordered mt-3">
                  <thead className="table-dark">
                    <tr>
                      <th>Day</th>
                      <th>Course</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.filter((c) => registered.includes(c.id)).map((c) => (
                      <tr key={c.id}>
                        <td>{c.day}</td>
                        <td>{c.name}</td>
                        <td>{c.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {role !== 'admin' && page === 'attendance' && (
              <section>
                <h3>Attendance</h3>
                <table className="table table-bordered mt-3">
                  <thead className="table-dark">
                    <tr>
                      <th>Course</th>
                      <th>Total</th>
                      <th>Attended</th>
                      <th>%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((a) => (
                      <tr key={a.c}>
                        <td>{a.c}</td>
                        <td>{a.t}</td>
                        <td>{a.a}</td>
                        <td>{a.t ? ((a.a / a.t) * 100).toFixed(1) + '%' : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {role !== 'admin' && page === 'marks' && (
              <section>
                <h3>Marks</h3>
                <table className="table table-bordered mt-3">
                  <thead className="table-dark">
                    <tr>
                      <th>Course</th>
                      <th>Mid-1</th>
                      <th>Mid-2</th>
                      <th>Assignment</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks.filter((m) => registeredNames.includes(m.c)).map((m) => (
                      <tr key={m.c}>
                        <td>{m.c}</td>
                        <td>{m.m1}</td>
                        <td>{m.m2}</td>
                        <td>{m.as}</td>
                        <td>{m.m1 + m.m2 + m.as}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {role === 'admin' && page === 'manageCourses' && (
              <section>
                <h3>Manage Courses</h3>
                <AddCourseForm onAdd={adminAddCourse} />
                <table className="table table-bordered mt-3">
                  <thead className="table-dark">
                    <tr>
                      <th>Course</th>
                      <th>Day</th>
                      <th>Time</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((c) => (
                      <tr key={c.id}>
                        <td>{c.name}</td>
                        <td>{c.day}</td>
                        <td>{c.time}</td>
                        <td>
                          <button className="btn btn-sm btn-danger" onClick={() => adminDeleteCourse(c.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {role === 'admin' && page === 'manageAttendance' && (
              <section>
                <h3>Manage Attendance</h3>
                <UpsertAttendanceForm onSave={adminUpsertAttendance} />
                <table className="table table-bordered mt-3">
                  <thead className="table-dark">
                    <tr>
                      <th>Course</th>
                      <th>Total</th>
                      <th>Attended</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((a) => (
                      <tr key={a.c}>
                        <td>{a.c}</td>
                        <td>{a.t}</td>
                        <td>{a.a}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {role === 'admin' && page === 'manageMarks' && (
              <section>
                <h3>Manage Marks</h3>
                <UpsertMarksForm onSave={adminUpsertMarks} />
                <table className="table table-bordered mt-3">
                  <thead className="table-dark">
                    <tr>
                      <th>Course</th>
                      <th>Mid-1</th>
                      <th>Mid-2</th>
                      <th>Assignment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks.map((m) => (
                      <tr key={m.c}>
                        <td>{m.c}</td>
                        <td>{m.m1}</td>
                        <td>{m.m2}</td>
                        <td>{m.as}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {role === 'admin' && page === 'registered' && (
              <section>
                <h3>Registered Courses</h3>
                <button className="btn btn-sm btn-warning mb-3" onClick={adminClearRegistered}>
                  Clear Registered
                </button>
                <table className="table table-bordered mt-3">
                  <thead className="table-dark">
                    <tr>
                      <th>Course ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registered.map((r) => (
                      <tr key={r}>
                        <td>{r}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
          </main>
        </div>
      )}
    </div>
  )
}

function AddCourseForm({ onAdd }) {
  const [name, setName] = useState('')
  const [day, setDay] = useState('')
  const [time, setTime] = useState('')
  return (
    <div className="mb-3">
      <div className="d-flex gap-2">
        <input className="form-control" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="form-control" placeholder="Day" value={day} onChange={(e) => setDay(e.target.value)} />
        <input className="form-control" placeholder="Time" value={time} onChange={(e) => setTime(e.target.value)} />
        <button className="btn btn-primary" onClick={() => { onAdd({ name, day, time }); setName(''); setDay(''); setTime('') }}>Add</button>
      </div>
    </div>
  )
}

function UpsertAttendanceForm({ onSave }) {
  const [c, setC] = useState('')
  const [t, setT] = useState('')
  const [a, setA] = useState('')
  return (
    <div className="mb-3 d-flex gap-2">
      <input className="form-control" placeholder="Course name" value={c} onChange={(e) => setC(e.target.value)} />
      <input className="form-control" placeholder="Total" value={t} onChange={(e) => setT(e.target.value)} />
      <input className="form-control" placeholder="Attended" value={a} onChange={(e) => setA(e.target.value)} />
      <button className="btn btn-primary" onClick={() => { onSave({ c, t: Number(t), a: Number(a) }); setC(''); setT(''); setA('') }}>Save</button>
    </div>
  )
}

function UpsertMarksForm({ onSave }) {
  const [c, setC] = useState('')
  const [m1, setM1] = useState('')
  const [m2, setM2] = useState('')
  const [as, setAs] = useState('')
  return (
    <div className="mb-3 d-flex gap-2">
      <input className="form-control" placeholder="Course name" value={c} onChange={(e) => setC(e.target.value)} />
      <input className="form-control" placeholder="Mid-1" value={m1} onChange={(e) => setM1(e.target.value)} />
      <input className="form-control" placeholder="Mid-2" value={m2} onChange={(e) => setM2(e.target.value)} />
      <input className="form-control" placeholder="Assignment" value={as} onChange={(e) => setAs(e.target.value)} />
      <button className="btn btn-primary" onClick={() => { onSave({ c, m1: Number(m1), m2: Number(m2), as: Number(as) }); setC(''); setM1(''); setM2(''); setAs('') }}>Save</button>
    </div>
  )
}
