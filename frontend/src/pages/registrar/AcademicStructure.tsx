import { GraduationCap } from 'lucide-react'
import { useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import './AcademicStructure.css'
import { apiFetch } from '../../services/api'

interface AcademicYearTerm {
  id: number
  label: string
}

interface School {
  id: number
  name: string
  abbreviation: string
}

interface Program {
  id: number
  name: string
}

interface Block {
  id: number
  block_name: string
  year_level: number
}

interface Student {
  id: number
  student_id: string
  first_name: string
  middle_name: string
  last_name: string
  email: string
  status: 'ACTIVE' | 'INACTIVE'
}

function AcademicStructure() {
  const [academicYearTerm, setAcademicYearTerm] = useState('')
  const [school, setSchool] = useState('')
  const [program, setProgram] = useState('')
  const [block, setBlock] = useState('')
  const [academicYearTerms, setAcademicYearTerms] = useState<AcademicYearTerm[]>([])
  const [isLoadingTerms, setIsLoadingTerms] = useState(true)
  const [termsError, setTermsError] = useState('')
  const [schools, setSchools] = useState<School[]>([])
  const [isLoadingSchools, setIsLoadingSchools] = useState(true)
  const [schoolsError, setSchoolsError] = useState('')
  const [programs, setPrograms] = useState<Program[]>([])
  const [isLoadingPrograms, setIsLoadingPrograms] = useState(false)
  const [programsError, setProgramsError] = useState('')
  const [blocks, setBlocks] = useState<Block[]>([])
  const [isLoadingBlocks, setIsLoadingBlocks] = useState(false)
  const [blocksError, setBlocksError] = useState('')
  const [isClassListVisible, setIsClassListVisible] = useState(false)
  const selectedBlock = blocks.find(
    (blockItem) => String(blockItem.id) === block
  )
  const [students, setStudents] = useState<Student[]>([])
  const [isLoadingStudents, setIsLoadingStudents] = useState(false)
  const [studentsError, setStudentsError] = useState('')

  useEffect(() => {
    const fetchAcademicYearTerms = async () => {
      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/scheduling/academic-years-terms/'
        )

        if (!response.ok) {
          throw new Error('Failed to load academic years and terms.')
        }

        const data: AcademicYearTerm[] = await response.json()

        setAcademicYearTerms(data)
      } catch (error) {
        console.error(error)
        setTermsError('Unable to load academic years and terms.')
      } finally {
        setIsLoadingTerms(false)
      }
    }

    fetchAcademicYearTerms()
  }, [])

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/scheduling/schools/'
        )

        if (!response.ok) {
          throw new Error('Failed to load schools.')
        }

        const data: School[] = await response.json()

        setSchools(data)
      } catch (error) {
        console.error(error)
        setSchoolsError('Unable to load schools.')
      } finally {
        setIsLoadingSchools(false)
      }
    }

    fetchSchools()
  }, [])

  useEffect(() => {
    setProgram('')
    setPrograms([])
    setProgramsError('')

    if (!school) {
      setIsLoadingPrograms(false)
      return
    }

    const controller = new AbortController()

    const fetchPrograms = async () => {
      setIsLoadingPrograms(true)

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/scheduling/programs/?school_id=${school}`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error('Failed to load programs.')
        }

        const data: Program[] = await response.json()

        setPrograms(data)
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error(error)
          setProgramsError('Unable to load programs.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingPrograms(false)
        }
      }
    }

    fetchPrograms()

    return () => {
      controller.abort()
    }
  }, [school])

  useEffect(() => {
    // Clear the previous Block selection and options.
    setBlock('')
    setBlocks([])
    setBlocksError('')

    // Don't fetch if no Program is selected.
    if (!program) {
      setIsLoadingBlocks(false)
      return
    }

    const controller = new AbortController()

    const fetchBlocks = async () => {
      setIsLoadingBlocks(true)

      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/scheduling/blocks/?program_id=${program}`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error('Failed to load blocks.')
        }

        const data: Block[] = await response.json()

        setBlocks(data)
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error(error)
          setBlocksError('Unable to load blocks.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingBlocks(false)
        }
      }
    }

    fetchBlocks()

    return () => {
      controller.abort()
    }
  }, [program])

  const handleReset = () => {
    setAcademicYearTerm('')
    setSchool('')
    setProgram('')
    setBlock('')
    setIsClassListVisible(false)
  }

  const handleView = async () => {
    if (!academicYearTerm || !school || !program || !block) {
      return
    }

    setIsClassListVisible(true)
    setIsLoadingStudents(true)
    setStudentsError('')
    setStudents([])

    try {
      const response = await apiFetch(
        `/api/scheduling/students/?block_id=${block}`
      )

      if (!response.ok) {
        throw new Error('Unable to retrieve student records.')
      }

      const data: Student[] = await response.json()

      setStudents(data)
    } catch (error) {
      console.error('Error fetching students:', error)
      setStudentsError(
        error instanceof Error
          ? error.message
          : 'Something went wrong while retrieving students.'
      )
    } finally {
      setIsLoadingStudents(false)
    }
  }

  return (
    <div className="academic-structure-page">
      <PageHeader
        title="Academic Structure"
        icon={GraduationCap}
      />

      <div className="academic-structure-container">
        <div className="filter-group">
          <label htmlFor="academic-year-term">
            Academic Year & Term
          </label>
          <select
            id="academic-year-term"
            value={academicYearTerm}
            onChange={(e) => setAcademicYearTerm(e.target.value)}
            disabled={isLoadingTerms || !!termsError}
          >
            <option value="">
              {isLoadingTerms
                ? 'Loading academic years and terms...'
                : 'Select Academic Year & Term'}
            </option>

            {academicYearTerms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.label}
              </option>
            ))}
          </select>
          {termsError && (
            <p className="filter-error">{termsError}</p>
          )}
        </div>

        <div className="filter-group">
          <label htmlFor="school">School</label>

          <select
            id="school"
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            disabled={!academicYearTerm || isLoadingSchools || !!schoolsError}
          >
            <option value="">
              {!academicYearTerm
                ? 'Select Academic Year & Term First'
                : isLoadingSchools
                  ? 'Loading schools...'
                  : 'Select School'}
            </option>

            {schools.map((schoolItem) => (
              <option key={schoolItem.id} value={schoolItem.id}>
                {schoolItem.name} ({schoolItem.abbreviation})
              </option>
            ))}
          </select>

          {schoolsError && (
            <p className="filter-error">{schoolsError}</p>
          )}
        </div>

        <div className="filter-row">
          <div className="filter-group">
            <label htmlFor="program">Program</label>

            <select
              id="program"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              disabled={!school || isLoadingPrograms || !!programsError}
            >
              <option value="">
                {!school
                  ? 'Select a School First'
                  : isLoadingPrograms
                    ? 'Loading programs...'
                    : 'Select Program'}
              </option>

              {programs.map((programItem) => (
                <option key={programItem.id} value={programItem.id}>
                  {programItem.name}
                </option>
              ))}
            </select>

            {programsError && (
              <p className="filter-error">{programsError}</p>
            )}
          </div>

          <div className="filter-group">
            <label htmlFor="block">Block</label>
            <select
              id="block"
              value={block}
              onChange={(e) => setBlock(e.target.value)}
              disabled={!program || isLoadingBlocks || !!blocksError}
            >
              <option value="">
                {!program
                  ? 'Select a Program first'
                  : isLoadingBlocks
                    ? 'Loading blocks...'
                    : blocksError
                      ? 'Unable to load blocks'
                      : blocks.length === 0
                        ? 'No blocks available'
                        : 'Select Block'}
              </option>

              {blocks.map((blockItem) => (
                <option key={blockItem.id} value={blockItem.id}>
                  {blockItem.block_name}
                </option>
              ))}
            </select>
            {blocksError && (
              <p className="filter-error">{blocksError}</p>
            )}
          </div>
        </div>

        <div className="filter-actions">
          <button
            type="button"
            className="reset-button"
            onClick={handleReset}
          >
            Reset
          </button>

          <button
            type="button"
            className="view-button"
            onClick={handleView}
          >
            View
          </button>
        </div>
      </div>
      {isClassListVisible && selectedBlock && (
        <div className="class-list-container">
          <div className="class-list-header">
            <div className="class-list-title">
              <h2>Class List — {selectedBlock.block_name}</h2>
              <p>
                {isLoadingStudents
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

              <button type="button" className="add-student-button">
                + Add Student
              </button>

              <button type="button" className="import-button">
                Import
              </button>

              <button type="button" className="export-button">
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
                  <th>Student Email</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {isLoadingStudents ? (
                  <tr>
                    <td colSpan={6} className="empty-table-message">
                      Loading student records...
                    </td>
                  </tr>
                ) : studentsError ? (
                  <tr>
                    <td colSpan={6} className="empty-table-message">
                      {studentsError}
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-table-message">
                      No students found.
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id}>
                      <td>{selectedBlock?.block_name}</td>

                      <td>
                        {[student.first_name, student.middle_name, student.last_name]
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
      )}
    </div>
  )
}

export default AcademicStructure