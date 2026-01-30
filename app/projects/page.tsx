'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../services/api'; 
import toast, { Toaster } from 'react-hot-toast';

export default function ProjectsPage() {
    const [projects, setProjects] = useState<any[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        status: 'pending', 
        user_id: 8 
    });

    const fetchProjects = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await api.get('/projects', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProjects(res.data.reverse());
        } catch (error: any) {
            if (error.response?.status === 401) toast.error("Session Expired");
        }
    };

    useEffect(() => { fetchProjects(); }, []);

    const openForm = (project: any = null) => {
        if (project) {
            setEditId(project.id);
            setFormData({
                name: project.name, 
                description: project.description,
                status: project.status, 
                user_id: project.user_id
            });
        } else {
            setEditId(null);
            setFormData({ name: '', description: '', status: 'pending', user_id: 8 });
        }
        setIsFormOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const tId = toast.loading('Saving...');
        try {
            const token = localStorage.getItem('token');
            await api({
                method: editId ? 'put' : 'post',
                url: editId ? `/projects/${editId}` : '/projects',
                data: formData,
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success('Success!', { id: tId });
            setIsFormOpen(false);
            fetchProjects();
        } catch (error: any) {
            toast.error('Failed to save', { id: tId });
        } finally { setLoading(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure?")) return;
        const tId = toast.loading('Deleting...');
        try {
            const token = localStorage.getItem('token');
            await api.delete(`/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            toast.success('Project deleted', { id: tId });
            fetchProjects();
        } catch (error) { toast.error('Failed to delete', { id: tId }); }
    };

    return (
        <div className="flex min-h-screen bg-[#F0F4F4] font-sans text-[#25343F]">
            <Toaster position="top-right" />
            
            <aside className="w-64 bg-white p-8 border-r border-gray-100 flex flex-col shrink-0 fixed h-full shadow-sm z-10">
                <h1 className="text-[32px] font-black text-[#FF9B51] mb-[55px]">InoTrack</h1>
                <nav className="space-y-6 text-gray-400 font-bold flex-1">
                    <Link href="/dashboard" className="block hover:text-[#25343F] transition-colors">• Dashboard</Link>
                    <Link href="/projects" className="block text-[#25343F] transition-colors">• Projects</Link>
                    <Link href="/tasks" className="block hover:text-[#25343F] transition-colors">• Tasks</Link>
                </nav>
            </aside>

            <main className="flex-1 ml-64 flex flex-col items-center justify-start p-12">
                {!isFormOpen ? (
                    <div className="w-full max-w-6xl">
                        <div className="flex justify-between items-center mb-10">
                            <h2 className="text-[40px] font-semibold tracking-tight">My Projects</h2>
                            <button onClick={() => openForm()} className="bg-[#FF9B51] px-6 py-2.5 rounded-lg font-bold text-black shadow-sm">+ New Project</button>
                        </div>
                        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 overflow-hidden">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-50 text-gray-400 uppercase text-[11px] font-bold tracking-[0.2em]">
                                        <th className="p-4">Project Name</th>
                                        <th className="p-4">Description</th>
                                        <th className="p-4 text-center">Status</th>
                                        <th className="p-4 w-[120px]"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {projects.map((p: any) => (
                                        <tr key={p.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                                            <td className="p-4 font-semibold text-[15px]">{p.name}</td>
                                            <td className="p-4 text-gray-500 text-sm max-w-xs truncate">{p.description}</td>
                                            <td className="p-4"><div className="flex justify-center"><span className="bg-[#F0F4F4] text-[#FF9B51] px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest">{p.status.replace('-', ' ')}</span></div></td>
                                            <td className="p-4">
                                                <div className="flex items-center justify-end gap-4">
                                                    <button onClick={() => openForm(p)} className="text-blue-400 font-bold text-xs hover:underline uppercase tracking-wider">Edit</button>
                                                    <button onClick={() => handleDelete(p.id)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-400 hover:bg-red-400 hover:text-white transition-all">✕</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="w-full max-w-[500px] mt-10">
                        <form onSubmit={handleSave} className="space-y-8">
                            <div>
                                <label className="block text-lg font-bold mb-3">Project Name:</label>
                                <input className="w-full p-3.5 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#FF9B51]" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                            </div>
                            <div>
                                <label className="block text-lg font-bold mb-3">Project Description:</label>
                                <textarea className="w-full p-3.5 bg-white border border-gray-200 rounded-xl resize-none" rows={8} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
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
                                <button type="submit" disabled={loading} className="px-10 py-3 bg-[#FF9B51] text-black rounded-lg font-black">{loading ? 'SAVING...' : 'SAVE'}</button>
                                <button type="button" onClick={() => setIsFormOpen(false)} className="px-10 py-3 text-gray-400 font-bold">CANCEL</button>
                            </div>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
}