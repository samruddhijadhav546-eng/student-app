import { useEffect, useState } from "react";
import "./App.css";

const empty = { name: "", email: "", phone: "", course: "" };

function StudentForm({ student, onSave, onCancel }) {
  const [form, setForm] = useState(student || empty);
  const [errors, setErrors] = useState({});

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const found = {};
    if (form.name.trim().length < 3) found.name = "Enter at least 3 letters";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter a valid email";
    if (!/^\d{10}$/.test(form.phone)) found.phone = "Enter 10 digits";
    if (!form.course.trim()) found.course = "Enter a course";
    setErrors(found);
    if (Object.keys(found).length === 0) {
      onSave(form);
      setForm(empty);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      {Object.keys(empty).map((field) => (
        <div key={field}>
          <input name={field} value={form[field]} onChange={change}
            placeholder={field[0].toUpperCase() + field.slice(1)} />
          <small>{errors[field]}</small>
        </div>
      ))}
      <button type="submit">{student ? "Update" : "Register"}</button>
      {student && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}

function StudentList({ students, onEdit, onDelete }) {
  if (students.length === 0) return <p>No students found.</p>;
  return students.map((s) => (
    <div className="card" key={s.id}>
      <h3>{s.name}</h3>
      <p>{s.course}</p>
      <p>{s.email} | {s.phone}</p>
      <button onClick={() => onEdit(s)}>Edit</button>
      <button onClick={() => onDelete(s.id)}>Delete</button>
    </div>
  ));
}

export default function App() {
  const [students, setStudents] = useState(
    () => JSON.parse(localStorage.getItem("students")) || []
  );
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem("students", JSON.stringify(students));
  }, [students]);

  const save = (data) => {
    if (editing) {
      setStudents(students.map((s) => (s.id === editing.id ? data : s)));
      setEditing(null);
    } else {
      setStudents([...students, { ...data, id: Date.now() }]);
    }
  };

  const remove = (id) => {
    if (!window.confirm("Delete this student?")) return;
    setStudents(students.filter((s) => s.id !== id));
    if (editing?.id === id) setEditing(null);
  };

  const shown = students.filter((s) =>
    (s.name + s.course + s.email).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main>
      <h1>Student Management</h1>
      <StudentForm key={editing?.id || "new"} student={editing}
        onSave={save} onCancel={() => setEditing(null)} />
      <input placeholder="Search students..." value={search}
        onChange={(e) => setSearch(e.target.value)} />
      <StudentList students={shown} onEdit={setEditing} onDelete={remove} />
    </main>
  );
}