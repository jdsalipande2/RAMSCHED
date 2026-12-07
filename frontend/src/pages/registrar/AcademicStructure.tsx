import { GraduationCap } from 'lucide-react'
import { useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import './AcademicStructure.css'
import { apiFetch } from '../../services/api'
import AcademicFilters from './academic-structure/components/AcademicFilters'
import StudentTable from './academic-structure/components/StudentTable'
import AddStudentModal from './academic-structure/components/AddStudentModal'
import ImportStudentsModal, {
  type ImportedStudent,
} from './academic-structure/components/ImportStudentsModal'
import ExportStudentsModal from './academic-structure/components/ExportStudentsModal'
import EditStudentModal from './academic-structure/components/EditStudentModal'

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
  const selectedAcademicYearTerm = academicYearTerms.find(
    (item) => String(item.id) === academicYearTerm
  )

  const selectedSchool = schools.find(
    (item) => String(item.id) === school
  )

  const selectedProgram = programs.find(
    (item) => String(item.id) === program
  )
  const [students, setStudents] = useState<Student[]>([])
  const [isLoadingStudents, setIsLoadingStudents] = useState(false)
  const [studentsError, setStudentsError] = useState('')
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false)
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importError, setImportError] = useState('')
  const handleImportFile = (file: File) => {
    console.log('Selected file:', file.name)
  }
  const [importedStudents, setImportedStudents] = useState<ImportedStudent[]>([])
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [isEditStudentModalOpen, setIsEditStudentModalOpen] = useState(false)
  const [isSavingStudent, setIsSavingStudent] = useState(false)
  const [studentFormError, setStudentFormError] = useState('')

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

  const handleImportStudents = async () => {
    if (!selectedBlock) {
      setImportError('Please select a block before importing students.')
      return
    }

    if (
      importedStudents.length === 0 ||
      importedStudents.some((student) => !student.is_valid)
    ) {
      setImportError('Please upload a file with valid student records.')
      return
    }

    setIsImporting(true)
    setImportError('')

    try {
      const response = await apiFetch(
        '/api/scheduling/students/bulk-import/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            block_id: selectedBlock.id,
            students: importedStudents.map((student) => ({
              first_name: student.first_name,
              middle_name: student.middle_name,
              last_name: student.last_name,
              email: student.email,
              status: student.status,
            })),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const errorDetails = data.errors
          ?.map((error: { row: number; message: string }) =>
            `Row ${error.row}: ${error.message}`
          )
          .join('\n')

        throw new Error(
          errorDetails || data.message || 'Unable to import students.'
        )
      }

      await handleView()
      setIsImportModalOpen(false)
      setImportedStudents([])
      setImportError('')

      alert(`${data.imported_count} students successfully imported!`)
    } catch (error) {
      console.error('Error importing students:', error)

      setImportError(
        error instanceof Error
          ? error.message
          : 'Something went wrong while importing students.'
      )
    } finally {
      setIsImporting(false)
    }
  }
  
  const handleAddStudent = async (studentData: {
    first_name: string
    middle_name: string
    last_name: string
    email: string
    status: 'ACTIVE' | 'INACTIVE'
  }) => {
    if (
      !studentData.first_name.trim() ||
      !studentData.last_name.trim() ||
      !studentData.email.trim() ||
      !block
    ) {
      setStudentFormError('Please complete all required fields.')
      return
    }

    setIsSavingStudent(true)
    setStudentFormError('')

    try {
      const response = await apiFetch('/api/scheduling/students/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...studentData,
          block_id: Number(block),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to add student.')
      }

      setIsAddStudentModalOpen(false)
      await handleView()
    } catch (error) {
      console.error('Error adding student:', error)

      setStudentFormError(
        error instanceof Error
          ? error.message
          : 'Something went wrong while adding the student.'
      )
    } finally {
      setIsSavingStudent(false)
    }
  }

  const handleEditStudent = async (studentData: {
    first_name: string
    middle_name: string
    last_name: string
    email: string
    status: 'ACTIVE' | 'INACTIVE'
  }) => {
    if (!selectedStudent) {
      setStudentFormError('No student selected for editing.')
      return
    }

    if (
      !studentData.first_name.trim() ||
      !studentData.last_name.trim() ||
      !studentData.email.trim()
    ) {
      setStudentFormError('Please complete all required fields.')
      return
    }

    setIsSavingStudent(true)
    setStudentFormError('')

    try {
      const response = await apiFetch(
        `/api/scheduling/students/${selectedStudent.id}/`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(studentData),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update student.')
      }

      setIsEditStudentModalOpen(false)
      setSelectedStudent(null)

      await handleView()
    } catch (error) {
      console.error('Error updating student:', error)

      setStudentFormError(
        error instanceof Error
          ? error.message
          : 'Something went wrong while updating the student.'
      )
    } finally {
      setIsSavingStudent(false)
    }
  }

  return (
    <div className="academic-structure-page">
      <PageHeader
        title="Academic Structure"
        icon={GraduationCap}
      />
      <AcademicFilters
        academicYearTerms={academicYearTerms}
        schools={schools}
        programs={programs}
        blocks={blocks}
        academicYearTerm={academicYearTerm}
        school={school}
        program={program}
        block={block}
        isLoadingTerms={isLoadingTerms}
        termsError={termsError}
        isLoadingSchools={isLoadingSchools}
        schoolsError={schoolsError}
        isLoadingPrograms={isLoadingPrograms}
        programsError={programsError}
        isLoadingBlocks={isLoadingBlocks}
        blocksError={blocksError}
        onAcademicYearTermChange={setAcademicYearTerm}
        onSchoolChange={setSchool}
        onProgramChange={setProgram}
        onBlockChange={setBlock}
        onReset={handleReset}
        onView={handleView}
      />
      {isClassListVisible && selectedBlock && (
        <StudentTable
          blockName={selectedBlock.block_name}
          students={students}
          isLoading={isLoadingStudents}
          error={studentsError}
          onAddStudent={() => setIsAddStudentModalOpen(true)}
          onImport={() => setIsImportModalOpen(true)}
          onExport={() => setIsExportModalOpen(true)}
          onEditStudent={(student) => {
            setSelectedStudent(student)
            setStudentFormError('')
            setIsEditStudentModalOpen(true)
          }}
        />
      )}
      <AddStudentModal
        isOpen={isAddStudentModalOpen}
        selectedBlock={selectedBlock}
        isSaving={isSavingStudent}
        error={studentFormError}
        onClose={() => setIsAddStudentModalOpen(false)}
        onSubmit={handleAddStudent}
      />
      <ImportStudentsModal
        isOpen={isImportModalOpen}
        isImporting={isImporting}
        error={importError}
        students={importedStudents}
        onImport={handleImportStudents}
        onClose={() => {
          setIsImportModalOpen(false)
          setImportError('')
          setImportedStudents([])
        }}
        onFileSelect={handleImportFile}
        onValidationComplete={(students) => {
          setImportedStudents(students)
        }}
      />
      <ExportStudentsModal
        isOpen={isExportModalOpen}
        blockName={selectedBlock?.block_name ?? ''}
        programName={selectedProgram?.name ?? ''}
        schoolName={selectedSchool?.name ?? ''}
        schoolAbbreviation={selectedSchool?.abbreviation ?? ''}
        academicYearTermLabel={selectedAcademicYearTerm?.label ?? ''}
        students={students}
        onClose={() => setIsExportModalOpen(false)}
      />
      <EditStudentModal
        isOpen={isEditStudentModalOpen}
        student={selectedStudent}
        selectedBlock={selectedBlock}
        isSaving={isSavingStudent}
        error={studentFormError}
        onClose={() => {
          setIsEditStudentModalOpen(false)
          setSelectedStudent(null)
          setStudentFormError('')
        }}
        onSubmit={handleEditStudent}
      />
    </div>
  )
}

export default AcademicStructure