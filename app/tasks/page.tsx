'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../services/api'; 
import toast, { Toaster } from 'react-hot-toast';

export default function TasksPage() {
    const [tasks, setTasks] = useState<any[]>([]);
    const [projects, setProjects] = useState<any[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        due_date: '',
        status: 'pending',
        priority: 'medium',
        project_id: '',
        parent_id: null
    });

    const getProjectName = (projectId: any) => {
        const project = projects.find((p: any) => p.id == projectId);
        return project ? project.name : 'Unknown Project';
    };

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const [resTasks, resProjects] = await Promise.all([
                api.get('/tasks', { headers }),
                api.get('/projects', { headers })
            ]);
            setTasks(resTasks.data.reverse());
            setProjects(resProjects.data);
        } catch (error: any) {
            if (error.response?.status === 401) toast.error("Session Expired");
        }
    };

    useEffect(() => { fetchData(); }, []);

    const openForm = (task: any = null) => {
        if (task) {
            setEditId(task.id);
            setFormData({
                title: task.title, 
                description: task.description,
                due_date: task.due_date,
                status: task.status, 
                priority: task.priority,
                project_id: task.project_id,
                parent_id: task.parent_id
            });
        } else {
            setEditId(null);
            setFormData({
                title: '',
                description: '',
                due_date: '',
                status: 'pending',
                priority: 'medium',
                project_id: projects.length > 0 ? projects[0].id : '', 
                parent_id: null
            });
        }
        setIsFormOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const tId = toast.loading('Saving task...');
        try {
            const token = localStorage.getItem('token');
            await api({
                method: editId ? 'put' : 'post',
                url: editId ? `/tasks/${editId}` : '/tasks',
                data: formData,
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success('Task Saved!', { id: tId });
            setIsFormOpen(false);
            fetchData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to save', { id: tId });
        } finally { setLoading(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure?")) return;
        const tId = toast.loading('Deleting...');
        try {
            const token = localStorage.getItem('token');
            await api.delete(`/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            toast.success('Deleted', { id: tId });
            fetchData();
        } catch (error) { toast.error('Failed to delete', { id: tId }); }
    };

    return (
        <div className="flex min-h-screen bg-[#F0F4F4] font-sans text-[#25343F]">
            <Toaster position="top-right" />
            
            <aside className="w-64 bg-white p-8 border-r border-gray-100 flex flex-col shrink-0 fixed h-full shadow-sm z-10">
                <h1 className="text-[32px] font-black text-[#FF9B51] mb-[55px]">InoTrack</h1>
                <nav className="space-y-6 text-gray-400 font-bold flex-1">
                    <Link href="/dashboard" className="block hover:text-[#25343F] transition-colors">• Dashboard</Link>
                    <Link href="/projects" className="block hover:text-[#25343F] transition-colors">• Projects</Link>
                    <Link href="/tasks" className="block text-[#25343F] transition-colors">• Tasks</Link>
                </nav>
            </aside>

            <main className="flex-1 ml-64 flex flex-col items-center justify-start p-12">
                {!isFormOpen ? (
                    <div className="w-full max-w-6xl">
                        <div className="flex justify-between items-center mb-10">
                            <h2 className="text-[40px] font-semibold tracking-tight">My Tasks</h2>
                            <button onClick={() => openForm()} className="bg-[#FF9B51] px-6 py-2.5 rounded-lg font-bold text-black shadow-sm hover:brightness-105 transition-all">+ New Task</button>
                        </div>
                        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 overflow-hidden">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-50 text-gray-400 uppercase text-[11px] font-bold tracking-[0.2em]">
                                        <th className="p-4">Task Name</th>
                                        <th className="p-4">Project</th>
                                        <th className="p-4">Priority</th>
                                        <th className="p-4">Due Date</th>
                                        <th className="p-4 text-center">Status</th>
                                        <th className="p-4"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tasks.map((t: any) => (
                                        <tr key={t.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                                            <td className="p-4 font-semibold text-[15px]">{t.title}</td>
                                            <td className="p-4">
                                                <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded">{getProjectName(t.project_id)}</span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${t.priority === 'high' ? 'text-red-500 bg-red-50' : t.priority === 'medium' ? 'text-orange-500 bg-orange-50' : 'text-blue-500 bg-blue-50'}`}>{t.priority}</span>
                                            </td>
                                            <td className="p-4 text-gray-500 text-sm">{t.due_date}</td>
                                            <td className="p-4"><div className="flex justify-center"><span className="bg-[#F0F4F4] text-[#FF9B51] px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest">{t.status.replace('-', ' ')}</span></div></td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <button onClick={() => openForm(t)} className="text-blue-400 font-bold text-xs hover:underline uppercase">Edit</button>
                                                    <button onClick={() => handleDelete(t.id)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-400 hover:bg-red-400 hover:text-white transition-all">✕</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="w-full max-w-[550px] mt-4">
                        <form onSubmit={handleSave} className="space-y-6">
                            <div>
                                <label className="block text-lg font-bold mb-2">Project:</label>
                                <select className="w-full p-3 bg-white border border-gray-200 rounded-xl" value={formData.project_id} onChange={e => setFormData({...formData, project_id: e.target.value})} required>
                                    <option value="">Select a Project</option>
                                    {projects.map((proj: any) => (
                                        <option key={proj.id} value={proj.id}>{proj.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-lg font-bold mb-2">Task Title:</label>
                                <input className="w-full p-3 bg-white border border-gray-200 rounded-xl" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
                            </div>
                            <div>
                                <label className="block text-lg font-bold mb-2">Description:</label>
                                <textarea className="w-full p-3 bg-white border border-gray-200 rounded-xl resize-none" rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <input type="date" className="w-full p-3 bg-white border border-gray-200 rounded-xl" value={formData.due_date} onChange={e => setFormData({...formData, due_date: e.target.value})} required />
                                <select className="w-full p-3 bg-white border border-gray-200 rounded-xl" value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-6">
                                <label className="text-lg font-bold">Status:</label>
                                <select className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-blue-400 font-bold" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                    <option value="pending">Pending</option>
                                    <option value="in-progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </div>
                            <div className="flex gap-4 pt-6">
                                <button type="submit" disabled={loading} className="px-10 py-3 bg-[#FF9B51] text-black rounded-lg font-black">{loading ? 'SAVING...' : 'SAVE TASK'}</button>
                                <button type="button" onClick={() => setIsFormOpen(false)} className="px-10 py-3 text-gray-400 font-bold">CANCEL</button>
                            </div>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
}