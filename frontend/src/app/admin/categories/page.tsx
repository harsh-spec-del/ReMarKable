'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, BookOpen, Trophy, Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

const categoryTypes = [
  { value: 'ACADEMIC', label: 'Academics', icon: Trophy, color: 'text-blue-400 bg-blue-50 dark:bg-blue-600/20' },
  { value: 'SPORTS', label: 'Sports', icon: Zap, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30' },
];

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({
    name: '',
    type: 'ACADEMIC',
    parentId: '',
    points: 0,
    description: '',
  });
  const [parentCategories, setParentCategories] = useState<any[]>([]);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await api.getCategories();
      const all = res.data?.categories || [];
      setCategories(all);
      const parents = all.filter((c: any) => !c.parentId);
      setParentCategories(parents.map((p: any) => ({ value: p.id, label: p.name })));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleOpenCreate = () => {
    setEditing(null);
    setForm({ name: '', type: 'ACADEMIC', parentId: '', points: 0, description: '' });
    setModalOpen(true);
  };

  const handleOpenEdit = (cat: any) => {
    setEditing(cat);
    setForm({ name: cat.name, type: cat.type, parentId: cat.parentId || '', points: cat.points, description: cat.description || '' });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.points) {
      toast.error('Name and points are required');
      return;
    }
    try {
      if (editing) {
        await api.updateAchievementCategory(editing.id, form);
        toast.success('Category updated');
      } else {
        await api.createAchievementCategory(form);
        toast.success('Category created');
      }
      setModalOpen(false);
      fetchCategories();
    } catch (error: any) {
      toast.error(error.message || 'Failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this category? This will also delete associated point configurations.')) return;
    try {
      await api.deleteAchievementCategory(id);
      toast.success('Category deleted');
      fetchCategories();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const grouped = categories.reduce((acc: Record<string, any[]>, c) => {
    const type = c.type || 'OTHER';
    if (!acc[type]) acc[type] = [];
    acc[type].push(c);
    return acc;
  }, {});

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Achievement Categories</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage categories and sub-categories for achievements</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={handleOpenCreate}>Add Category</Button>
      </div>

      {Object.entries(grouped).map(([type, items]) => (
        <Card key={type}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge variant={type === 'ACADEMIC' ? 'info' : 'success'}>
                {type === 'ACADEMIC' ? 'Academics' : 'Sports'}
              </Badge>
              Categories
            </CardTitle>
          </CardHeader>
          <div className="px-6 pb-6 space-y-3">
            {items.map((cat, i) => (
              <motion.div key={cat.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <div className="flex items-center justify-between p-4 rounded-xl bg-page-bg dark:bg-gray-800/30">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center">
                      {type === 'ACADEMIC' ? <Trophy className="h-5 w-5 text-blue-400" /> : <Zap className="h-5 w-5 text-emerald-600" />}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{cat.name}</h3>
                      {cat.parentId && <p className="text-xs text-gray-400">Sub-category</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {cat.points > 0 && (
                      <Badge variant="info" className="mr-2">{cat.points} pts</Badge>
                    )}
                    <Badge variant={cat.parentId ? 'success' : 'default'}>
                      {cat.parentId ? 'Sub-category' : 'Parent'}
                    </Badge>
                    <div className="flex gap-1">
                      <button onClick={() => handleOpenEdit(cat)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"><Pencil className="h-3.5 w-3.5" /></button>
                      <button onClick={() => handleDelete(cat.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      ))}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'New Category'} size="lg">
        <div className="space-y-4">
          <Input
            label="Category Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Hackathon Winner, Intra College"
          />
          <Select
            label="Type"
            options={categoryTypes.map(t => ({ value: t.value, label: t.label }))}
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          />
          <Select
            label="Parent Category (leave empty for parent category)"
            options={[{ value: '', label: 'None (Parent Category)' }, ...parentCategories]}
            value={form.parentId}
            onChange={(e) => setForm({ ...form, parentId: e.target.value })}
          />
          <Input
            label="Points"
            type="number"
            value={form.points}
            onChange={(e) => setForm({ ...form, points: parseInt(e.target.value) || 0 })}
            min={0}
          />
          <Input
            label="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Brief description"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Update' : 'Create'}</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}