import type { LucideIcon } from 'lucide-react'
import './PageHeader.css'

interface PageHeaderProps {
  title: string
  icon: LucideIcon
}

function PageHeader({ title, icon: Icon }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div className="page-header-title">
        <Icon size={28} strokeWidth={2} />
        <h1>{title}</h1>
      </div>

      <div className="page-header-divider" />
    </div>
  )
}

export default PageHeader