import React, { useState, useEffect } from 'react';

// ---------- Mock API for courses ----------
function fetchCoursesMock() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 'c101', name: 'Computer Science' },
        { id: 'c102', name: 'Mathematics' },
        { id: 'c103', name: 'Physics' },
        { id: 'c104', name: 'Chemistry' },
        { id: 'c105', name: 'English Literature' },
      ]);
    }, 500);
  });
}

// ---------- Helpers ----------
const emailRegex = /^[\w-.]+@[\w-]+\.[a-zA-Z]{2,}$/;
const LS_KEY = 'sms_students_v2'; // localStorage key

// Generate unique ID for new students
function uid(prefix = '') {
  return prefix + Math.random().toString(36).slice(2, 9);
}

// Convert uploaded image file to data URL
function readImageAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Load students from localStorage
function loadStudentsFromStorage() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// Save students to localStorage
function saveStudentsToStorage(list) {
  localStorage.setItem(LS_KEY, JSON.stringify(list));
}

// ---------- Main App ----------
export default function App() {
  const [courses, setCourses] = useState([]); // available courses
  const [students, setStudents] = useState(() => loadStudentsFromStorage()); // saved students
  const [loadingCourses, setLoadingCourses] = useState(true); // show loading spinner
  const [formOpen, setFormOpen] = useState(false); // modal open state
  const [editingStudent, setEditingStudent] = useState(null); // currently editing student

  // Fetch courses when app loads
  useEffect(() => {
    fetchCoursesMock()
      .then(setCourses)
      .finally(() => setLoadingCourses(false));
  }, []);

  // Save students to localStorage whenever students list changes
  useEffect(() => {
    saveStudentsToStorage(students);
  }, [students]);

  // Open modal to add a new student
  function openAddForm() {
    setEditingStudent(null);
    setFormOpen(true);
  }

  // Open modal to edit an existing student
  function openEditForm(student) {
    setEditingStudent(student);
    setFormOpen(true);
  }

  // Delete student with confirmation
  function handleDelete(id) {
    if (window.confirm('Delete this student?')) {
      setStudents((list) => list.filter((s) => s.id !== id));
    }
  }

  // Save new or updated student
  function handleSaveStudent(payload) {
    if (editingStudent) {
      setStudents((list) => list.map((s) => (s.id === payload.id ? payload : s)));
    } else {
      setStudents((list) => [{ ...payload, id: uid('s_') }, ...list]);
    }
    setFormOpen(false);
    setEditingStudent(null);
  }

  return (
    <div style={styles.app}>
      {/* ---------- Header ---------- */}
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>Student Dashboard</h1>
        <div style={styles.headerActions}>
          <button style={styles.primaryBtn} onClick={openAddForm}>+ Add Student</button>
        </div>
      </header>

      {/* ---------- Stats Row ---------- */}
      <div style={styles.statsRow}>
        <div style={styles.statBox}>
          <div style={styles.statNumber}>{students.length}</div>
          <div style={styles.statLabel}>Total Students</div>
        </div>
        <div style={styles.statBox}>
          <div style={styles.statNumber}>{courses.length}</div>
          <div style={styles.statLabel}>Total Courses</div>
        </div>
      </div>

      {/* ---------- Main Content ---------- */}
      <main style={styles.main}>
        {/* Student List */}
        <section style={styles.studentSection}>
          <div style={styles.card}>
            <h2 style={styles.h2}>Students</h2>
            <StudentList
              students={students}
              courses={courses}
              onEdit={openEditForm}
              onDelete={handleDelete}
            />
          </div>
        </section>

        {/* Courses Info */}
        <aside style={styles.aside}>
          <div style={styles.card}>
            <h2 style={styles.h2}>Courses</h2>
            {loadingCourses ? (
              <div>Loading courses...</div>
            ) : (
              <ul>
                {courses.map((c) => <li key={c.id}>{c.name}</li>)}
              </ul>
            )}
          </div>
        </aside>
      </main>

      {/* ---------- Modal for Add/Edit Student ---------- */}
      {formOpen && (
        <StudentFormModal
          onClose={() => { setFormOpen(false); setEditingStudent(null); }}
          courses={courses}
          onSave={handleSaveStudent}
          initial={editingStudent}
        />
      )}

      {/* ---------- Footer ---------- */}
      <footer style={styles.footer}> Student Management System © 2025</footer>
    </div>
  );
}

// ---------- Student List Component ----------
function StudentList({ students, courses, onEdit, onDelete }) {
  const [query, setQuery] = useState(''); // search query

  // Filter students based on name, email, or course
  const filtered = students.filter((s) => {
    const q = query.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (getCourseName(s.enrolledCourse, courses) || '').toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <input
        type="text"
        placeholder="Search by name, email, or course"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={styles.searchInput}
      />
      {filtered.length === 0 ? (
        <div style={{ padding: 20, color: '#666' }}>No students found.</div>
      ) : (
        <ul style={styles.studentList}>
          {filtered.map((s) => (
            <li key={s.id} style={styles.studentItem}>
              <div style={styles.studentLeft}>
                <img src={s.profileImage || defaultAvatar} alt="avatar" style={styles.avatar} />
                <div>
                  <div style={styles.studentName}>{s.name}</div>
                  <div style={styles.studentMeta}>{s.email}</div>
                  <div style={styles.enrolledCourse}>{getCourseName(s.enrolledCourse, courses)}</div>
                </div>
              </div>
              <div style={styles.studentActions}>
                <button style={styles.ghostBtn} onClick={() => onEdit(s)}>Edit</button>
                <button style={styles.dangerBtn} onClick={() => onDelete(s.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Get course name from course ID
function getCourseName(courseId, courses) {
  if (!courseId) return '—';
  const c = courses.find((x) => x.id === courseId);
  return c ? c.name : 'Unknown';
}

// ---------- Student Form Modal ----------
function StudentFormModal({ onClose, courses, onSave, initial }) {
  const [name, setName] = useState(initial?.name || '');
  const [email, setEmail] = useState(initial?.email || '');
  const [enrolledCourse, setEnrolledCourse] = useState(initial?.enrolledCourse || '');
  const [profileImage, setProfileImage] = useState(initial?.profileImage || '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Set default course if not selected
  useEffect(() => {
    if (!enrolledCourse && courses.length > 0) setEnrolledCourse(courses[0].id);
  }, [courses]);

  // Handle profile image upload
  async function handleFileChange(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const dataUrl = await readImageAsDataURL(f);
    setProfileImage(dataUrl);
  }

  // Validate form inputs
  function validate() {
    const err = {};
    if (!name.trim()) err.name = 'Name is required';
    if (!email.trim()) err.email = 'Email is required';
    else if (!emailRegex.test(email)) err.email = 'Invalid email';
    if (!enrolledCourse) err.enrolledCourse = 'Choose a course';
    setErrors(err);
    return Object.keys(err).length === 0;
  }

  // Handle form submission
  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const payload = {
      id: initial?.id || uid('s_'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      enrolledCourse,
      profileImage,
    };

    await new Promise((r) => setTimeout(r, 300)); // simulate delay
    onSave(payload);
    setSaving(false);
  }

  return (
    <div style={styles.modalBackdrop}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h3 style={{ margin: 0 }}>{initial ? 'Edit Student' : 'Add Student'}</h3>
          <button onClick={onClose} style={styles.closeBtn}>×</button>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} style={styles.input} />
            {errors.name && <div style={styles.err}>{errors.name}</div>}
          </label>
          <label style={styles.label}>
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} />
            {errors.email && <div style={styles.err}>{errors.email}</div>}
          </label>
          <label style={styles.label}>
            Course
            <select value={enrolledCourse} onChange={(e) => setEnrolledCourse(e.target.value)} style={styles.input}>
              <option value="">-- choose course --</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.enrolledCourse && <div style={styles.err}>{errors.enrolledCourse}</div>}
          </label>
          <label style={styles.label}>
            Profile Image
            <input type="file" accept="image/*" onChange={handleFileChange} style={styles.inputFile} />
            {profileImage && (
              <img src={profileImage} alt="preview" style={{ width: 86, height: 86, borderRadius: '50%', marginTop: 8, objectFit: 'cover' }} />
            )}
          </label>
          <div style={styles.formActions}>
            <button type="button" style={styles.ghostBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={styles.primaryBtn} disabled={saving}>{saving ? 'Saving...' : initial ? 'Update' : 'Add'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------- Default Avatar ----------
const defaultAvatar =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24"><rect fill="%23f3f4f6" width="24" height="24" rx="4"/><circle cx="12" cy="9" r="3" fill="%23cbd5e1"/><path d="M4 20c1.333-3 4.667-5 8-5s6.667 2 8 5" stroke="%23cbd5e1" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>';

// ---------- Modern Inline Styles ----------
const styles = {
  app: { fontFamily: "'Poppins', sans-serif", minHeight: '100vh', background: '#f4f7f9', color: '#1f2937' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 20, background: '#ffffff', boxShadow: '0 3px 10px rgba(0,0,0,0.05)', borderBottomLeftRadius: 12, borderBottomRightRadius: 12 },
  headerTitle: { margin: 0, fontSize: 35, fontWeight: 600 },
  headerActions: { display: 'flex', gap: 12, alignItems: 'center' },
  headerSearch: { padding: 8, borderRadius: 8, border: '1px solid #d1d5db', outline: 'none' },

  statsRow: { display: 'flex', gap: 20, padding: 20 },
  statBox: { flex: 1, padding: 16, background: '#ffffff', borderRadius: 12, textAlign: 'center', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' },
  statNumber: { fontSize: 22, fontWeight: 700 },
  statLabel: { fontSize: 14, color: '#6b7280' },

  main: { display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, padding: 20 },
  studentSection: {},
  aside: {},

  card: { background: '#ffffff', borderRadius: 16, padding: 18, boxShadow: '0 8px 20px rgba(0,0,0,0.08)' },
  h2: { marginBottom: 12, fontSize: 18 },

  primaryBtn: { background: 'linear-gradient(90deg,#ff7e5f,#feb47b)', color: '#fff', padding: '10px 16px', borderRadius: 12, border: 'none', cursor: 'pointer' },
  ghostBtn: { background: 'transparent', border: '1px solid #cbd5e1', padding: '8px 14px', borderRadius: 10, cursor: 'pointer', color: '#374151' },
  dangerBtn: { background: '#fee2e2', border: '1px solid #fca5a5', padding: '8px 12px', borderRadius: 10, cursor: 'pointer', color: '#b91c1c' },

  searchInput: { width: '100%', padding: 8, borderRadius: 8, border: '1px solid #d1d5db', marginBottom: 12, outline: 'none' },
  studentList: { listStyle: 'none', padding: 0, margin: 0 },
  studentItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderBottom: '1px solid #f3f4f6', borderRadius: 10 },
  studentLeft: { display: 'flex', gap: 12, alignItems: 'center' },
  avatar: { width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', border: '2px solid #e0f2fe' },
  studentName: { fontWeight: 600 },
  studentMeta: { fontSize: 13, color: '#6b7280' },
  enrolledCourse: { fontSize: 13, color: '#2563eb', marginTop: 2 },
  studentActions: { display: 'flex', gap: 8 },

  modalBackdrop: { position: 'fixed', inset: 0, background: 'rgba(31,41,55,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 },
  modal: { width: '100%', maxWidth: 680, borderRadius: 16, overflow: 'hidden', background: '#ffffff', boxShadow: '0 15px 35px rgba(0,0,0,0.25)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottom: '1px solid #e5e7eb' },
  closeBtn: { border: 'none', background: 'transparent', fontSize: 26, cursor: 'pointer', color: '#ef4444' },
  form: { padding: 16, display: 'grid', gap: 12 },
  label: { display: 'block', fontSize: 14, color: '#374151' },
  input: { width: '95%', padding: 10, borderRadius: 12, border: '1px solid #cbd5e1', marginTop: 6 },
  inputFile: { marginTop: 8 },
  err: { color: '#dc2626', fontSize: 13, marginTop: 6 },
  formActions: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 },

  footer: { padding: 16, textAlign: 'center', fontSize: 13, color: '#6b7280', background: '#fef9f0', marginTop: 20 },

  '@media (max-width: 900px)': { main: { gridTemplateColumns: '1fr' } },
};
