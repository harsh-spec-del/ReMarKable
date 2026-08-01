'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Plus, Pencil, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', shortName: '', code: '' });

  const fetchDepts = async () => {
    setIsLoading(true);
    try {
      const res = await api.getDepartments();
      setDepartments(res.data.departments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchDepts(); }, []);

  const handleOpenCreate = () => {
    setEditing(null);
    setForm({ name: '', shortName: '', code: '' });
    setModalOpen(true);
  };

  const handleOpenEdit = (dept: any) => {
    setEditing(dept);
    setForm({ name: dept.name, shortName: dept.shortName, code: dept.code });
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        await api.updateDepartment(editing.id, form);
        toast.success('Department updated');
      } else {
        await api.createDepartment(form);
        toast.success('Department created');
      }
      setModalOpen(false);
      fetchDepts();
    } catch (error: any) {
      toast.error(error.message || 'Failed');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteDepartment(id);
      toast.success('Department deleted');
      fetchDepts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Departments</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{departments.length} departments</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={handleOpenCreate}>Add Department</Button>
      </div>

      {departments.length === 0 ? (
        <Card><EmptyState icon={<GraduationCap className="h-8 w-8" />} title="No departments" description="Create your first department." action={<Button onClick={handleOpenCreate}>Add Department</Button>} /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept, i) => (
            <motion.div key={dept.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                      <GraduationCap className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{dept.name}</h3>
                      <p className="text-xs text-gray-400">{dept.shortName} · {dept.code}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleOpenEdit(dept)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"><Pencil className="h-3.5 w-3.5" /></button>
                    <button onClick={() => handleDelete(dept.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Badge variant="info">{dept._count?.students || 0} Students</Badge>
                  <Badge variant="purple">{dept._count?.teachers || 0} Teachers</Badge>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Department' : 'New Department'}>
        <div className="space-y-4">
          <Input label="Department Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Computer Science & Engineering" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Short Name" value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} placeholder="CSE" />
            <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="CS" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Update' : 'Create'}</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
