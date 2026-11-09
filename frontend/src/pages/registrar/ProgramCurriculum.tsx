import { BookOpen } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import './ProgramCurriculum.css'

function ProgramCurriculum() {
  return (
    <div className="program-curriculum-page">
      <PageHeader
        title="Program Curriculum"
        icon={BookOpen}
      />
    </div>
  )
}

export default ProgramCurriculum
