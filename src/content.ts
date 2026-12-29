// Demo content. Change the email and availability before publishing.
export const profile = {
  name: 'Alex Morgan',
  email: 'alex@example.com',
  available: true,
  portrait: '',
  introduction: 'I build fast, thoughtfully designed web apps with React, Next.js, and Node.js.',
  about: [
    'I’m a full-stack web developer who likes working on both sides of a feature. I might start with the data model in the morning and spend the afternoon getting a button to feel just right.',
    'My go-to tools are TypeScript, React, and Node.js. I care about readable code, accessible interfaces, and making the web feel fast on any device.',
  ],
}

export const skills = ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'GitHub']

export type Project = {
  name: string
  category: string
  technologies: string[]
  description: string
  preview: 'analytics' | 'board'
  image?: string
  url?: string
  repository?: string
}

export const projects: Project[] = [
  {
    name: 'Pulse',
    category: 'Analytics dashboard',
    technologies: ['Next.js', 'TypeScript', 'Node.js'],
    description: 'A dashboard for independent creators to see which posts bring readers back. Date filters and interactive charts show how traffic, engagement, and signups change over time.',
    preview: 'analytics',
  },
  {
    name: 'Tandem',
    category: 'Project management',
    technologies: ['React', 'TypeScript', 'Node.js'],
    description: 'A shared project board for small teams. Teammates can assign tasks, drag cards between stages, and see updates without refreshing the page.',
    preview: 'board',
  },
]
