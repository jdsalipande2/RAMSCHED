interface Student {
  id: number
  student_id: string
  first_name: string
  middle_name: string
  last_name: string
  email: string
  status: 'ACTIVE' | 'INACTIVE'
}

interface StudentTableProps {
  blockName: string
  students: Student[]
  isLoading: boolean
  error: string
  onAddStudent: () => void
  onImport: () => void
  onExport: () => void
}

function StudentTable({
  blockName,
  students,
  isLoading,
  error,
  onAddStudent,
  onImport,
  onExport,
}: StudentTableProps) {
  return (
    <div className="class-list-container">
        <div className="class-list-header">
        <div className="class-list-title">
            <h2>Class List — {blockName}</h2>
            <p>
            {isLoading
                ? 'Loading students...'
                : `${students.length} Students`}
            </p>
        </div>

        <div className="class-list-actions">
            <input
            type="text"
            placeholder="Search students..."
            className="student-search"
            />

            <button
            type="button"
            className="add-student-button"
            onClick={onAddStudent}
            >
            + Add Student
            </button>

            <button
            type="button"
            className="import-button"
            onClick={onImport}
            >
            Import
            </button>

            <button
            type="button"
            className="export-button"
            onClick={onExport}
            disabled={isLoading || students.length === 0}
            >
            Export
            </button>
        </div>
        </div>

        <div className="student-table-wrapper">
        <table className="student-table">
            <thead>
            <tr>
                <th>Block</th>
                <th>Student Name</th>
                <th>Student ID</th>
                <th>Email</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
            </thead>

            <tbody>
            {isLoading ? (
                <tr>
                <td colSpan={6}>Loading students...</td>
                </tr>
            ) : error ? (
                <tr>
                <td colSpan={6}>{error}</td>
                </tr>
            ) : students.length === 0 ? (
                <tr>
                <td colSpan={6}>No students found in this block.</td>
                </tr>
            ) : (
                students.map((student) => (
                <tr key={student.id}>
                    <td>{blockName}</td>
                    <td>
                    {[
                        student.first_name,
                        student.middle_name,
                        student.last_name,
                    ]
                        .filter(Boolean)
                        .join(' ')}
                    </td>
                    <td>{student.student_id}</td>
                    <td>{student.email}</td>
                    <td>{student.status}</td>
                    <td>
                    <button type="button" className="edit-student-button">
                        Edit
                    </button>
                    </td>
                </tr>
                ))
            )}
            </tbody>
        </table>
        </div>
    </div>
    )
}

export default StudentTable