import ProjectRunner from '@/components/ProjectRunner';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'VS Code Project Mode & Repository Engine | Magnum Documentation',
  description: 'Interactive VS Code style development environment to learn codebases file-by-file.',
};

export default function ProjectModePage() {
  return (
    <div className="h-full w-full overflow-hidden flex flex-col bg-[#1e1e1e]">
      <ProjectRunner />
    </div>
  );
}
