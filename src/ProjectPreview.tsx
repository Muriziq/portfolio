import { Activity, Layers, MoreHorizontal, Plus } from 'lucide-react'
import type { Project } from './content'

function Analytics() {
  return <>
    <div className="mock-nav"><Activity/> Pulse <small>Overview　 Audience　 Reports</small><i/></div>
    <div className="mock-main">
      <b>Overview</b>
      <div className="mock-row">{['Visitors','Page views','New subscribers'].map((name, i) =>
        <div key={name}>{name}<strong>{['24,836','98,250','1,394'][i]} <em>↗ {12 - i}%</em></strong></div>)}
      </div>
      <div className="chart">Visitor activity
        <svg viewBox="0 0 400 100" fill="none">
          <path stroke="#594f74" strokeDasharray="3 3" d="M0 20H400 M0 50H400 M0 80H400"/>
          <path stroke="#976cff" strokeWidth="3" d="M0 85 C16 77 24 90 37 76 S55 45 72 56 S96 67 115 50 S142 85 164 66 S196 24 212 37 S236 60 258 38 S280 21 299 33 S322 17 341 23 S369 46 400 5"/>
        </svg>
      </div>
    </div>
  </>
}

function Board() {
  const tasks = [['Wireframes','Define scope'],['Design system','User interviews'],['Brand identity','Kickoff meeting']]
  return <>
    <div className="mock-nav"><Layers/> Tandem <small>Workspace　 Projects　 Team</small><i/></div>
    <div className="mock-main">
      <b>Product design</b>
      <div className="mock-row">{tasks.map((column, i) => <div key={i}>
        <strong>{['To do','In progress','Done'][i]}<Plus/></strong>
        {column.map((task, j) => <div className="task" key={task}><em/>{task}<div><i/><MoreHorizontal/></div>
          {i === 1 && !j && <div className="swatch"/>}
        </div>)}
      </div>
    )}</div></div>
  </>
}

export default function ProjectPreview({ project }: { project: Project }) {
  return <div className={'preview ' + project.preview} aria-hidden="true">
    {project.image ? <img src={project.image} alt=""/> :
      <div className="mock">{project.preview === 'analytics' ? <Analytics/> : <Board/>}</div>}
  </div>
}
