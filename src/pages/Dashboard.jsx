import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Courses from "../components/Courses";
import Timetable from "../components/Timetable";
import Attendance from "../components/Attendance";
import Marks from "../components/Marks";
import { courses, attendance, marks } from "../data/data";

export default function Dashboard({ onLogout }) {
  const [page, setPage] = useState("courses");
  const [registered, setRegistered] = useState([]);

  return (
    <div style={{ display: "flex" }}>
      <Sidebar page={page} setPage={setPage} onLogout={onLogout} />
      <div className="p-4 flex-fill bg-light">
        {page === "courses" && <Courses courses={courses} registered={registered} setRegistered={setRegistered} />}
        {page === "timetable" && <Timetable courses={courses} registered={registered} />}
        {page === "attendance" && <Attendance attendance={attendance} />}
        {page === "marks" && <Marks marks={marks} courses={courses} registered={registered} />}
      </div>
    </div>
  );
}