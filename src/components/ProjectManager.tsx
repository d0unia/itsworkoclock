import React, { useState } from 'react';
import { Plus, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Project } from '../types';
import { generateId, getProjectEmojis } from '../utils/helpers';

interface ProjectManagerProps {
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  onSelectProject: (projectId: string) => void;
  activeProjectId: string | null;
}

export const ProjectManager: React.FC<ProjectManagerProps> = ({ projects, setProjects, onSelectProject, activeProjectId }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newProjectName, setNewProjectName] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const emojis = getProjectEmojis();
  const [selectedEmoji, setSelectedEmoji] = useState(emojis[0]);

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      const newProject: Project = {
        id: generateId(),
        name: newProjectName.trim(),
        emoji: selectedEmoji,
        createdAt: new Date()
      };
      
      setProjects(prev => [...prev, newProject]);
      setNewProjectName('');
      setIsCreating(false);
      setSelectedEmoji(emojis[0]);
    }
  };

  const handleEditProject = (id: string, name: string) => {
    setProjects(prev => prev.map(project => 
      project.id === id ? { ...project, name } : project
    ));
    setEditingId(null);
  };

  const handleDeleteProject = (id: string) => {
    setProjects(prev => prev.map(project => 
      project.id === id ? { ...project, deletedAt: new Date() } : project
    ));
    setShowDeleteConfirm(null);
  };

  const activeProjects = projects.filter(p => !p.deletedAt);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Projects</h2>
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 transition-all duration-200"
        >
          <Plus size={18} />
          Add Project
        </button>
      </div>

      {isCreating && (
        <div className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-xl">
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="Project name"
              className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-10 gap-2 mb-3">
            {emojis.map(emoji => (
              <button
                key={emoji}
                onClick={() => setSelectedEmoji(emoji)}
                className={`w-8 h-8 text-lg rounded-lg border-2 transition-all duration-200 flex items-center justify-center ${
                  selectedEmoji === emoji ? 'border-blue-500 bg-blue-50 scale-110' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCreateProject}
              className="flex items-center gap-2 bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 transition-all duration-200"
            >
              <CheckCircle size={16} />
              Create
            </button>
            <button
              onClick={() => {
                setIsCreating(false);
                setNewProjectName('');
                setSelectedEmoji(emojis[0]);
              }}
              className="flex items-center gap-2 bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition-all duration-200"
            >
              <XCircle size={16} />
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {activeProjects.map(project => (
          <div
            key={project.id}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
              activeProjectId === project.id
                ? 'bg-blue-50 border border-blue-200 text-blue-700'
                : 'bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-700'
            }`}
          >
            <span className="text-lg flex-shrink-0">
              {project.emoji}
            </span>
            
            {editingId === project.id ? (
              <div className="flex items-center gap-2 flex-1">
                <input
                  type="text"
                  defaultValue={project.name}
                  onBlur={(e) => handleEditProject(project.id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleEditProject(project.id, e.currentTarget.value);
                    } else if (e.key === 'Escape') {
                      setEditingId(null);
                    }
                  }}
                  className="flex-1 px-2 py-1 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  autoFocus
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 flex-1 cursor-pointer" onClick={() => onSelectProject(project.id)}>
                <span className="font-medium">{project.name}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={() => setEditingId(project.id)}
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200 transition-all duration-200"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => setShowDeleteConfirm(project.id)}
                className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-all duration-200"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold mb-4 text-gray-900">Archive Project</h3>
            <p className="text-gray-800 mb-6">
              Are you sure you want to delete this project? This will archive the project but preserve all time logs.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDeleteProject(showDeleteConfirm)}
                className="flex-1 bg-red-500 text-white py-2 rounded-xl hover:bg-red-600 transition-all duration-200"
              >
                Archive
              </button>
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-xl hover:bg-gray-200 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};