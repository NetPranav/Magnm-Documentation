import ProjectRunner from '@/components/ProjectRunner';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Learn By Project & Connected Repositories | Magnum Documentation',
  description: 'Master systems and cloud-native architecture by analyzing repositories file-by-file with interactive coding challenges.',
};

export default function ProjectModePage() {
  return (
    <div className="h-full w-full flex flex-col p-4 sm:p-6 animate-fade-in">
      <div className="mb-4">
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-foreground">
          Interactive Project Mode: Connect Repositories & Learn File-by-File
        </h1>
        <p className="text-text-secondary text-xs sm:text-sm mt-1">
          Connect your GitHub repository or study open-source presets. The AI breaks down the architecture line-by-line in topological dependency order with persistent progress saving.
        </p>
      </div>
      
      <div className="flex-1 bg-background border border-border rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[650px]">
        <ProjectRunner />
      </div>
    </div>
  );
}
