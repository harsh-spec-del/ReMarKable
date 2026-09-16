'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Save, Plus, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { api } from '@/lib/api';
import { PointConfig } from '@/types';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

export default function AdminPointsPage() {
  const [configs, setConfigs] = useState<PointConfig[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    category: 'ACADEMIC',
    subCategory: '',
    achievementType: 'OTHER',
    points: 0,
    description: '',
  });
  const [isCreating, setIsCreating] = useState(false);

  const fetchConfigs = async () => {
    setIsLoading(true);
    try {
      const res = await api.getPointConfig();
      setConfigs(res.data.configs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchConfigs(); }, []);

  const handleSave = async (id: string) => {
    try {
      await api.updatePointConfig(id, { points: editValue });
      toast.success('Points updated');
      setEditingId(null);
      fetchConfigs();
    } catch (error: any) {
      toast.error(error.message || 'Update failed');
    }
  };

  const handleCreate = async () => {
    if (!createForm.subCategory || !createForm.achievementType || !createForm.points) {
      toast.error('Fill all required fields');
      return;
    }
    setIsCreating(true);
    try {
      await api.createPointConfig(createForm);
      toast.success('Point configuration created');
      setCreateModalOpen(false);
      setCreateForm({ category: 'ACADEMIC', subCategory: '', achievementType: 'OTHER', points: 0, description: '' });
      fetchConfigs();
    } catch (error: any) {
      toast.error(error.message || 'Creation failed');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this point configuration?')) return;
    try {
      await api.deletePointConfig(id);
      toast.success('Deleted');
      fetchConfigs();
    } catch (error: any) {
      toast.error(error.message || 'Delete failed');
    }
  };

  const grouped = configs.reduce((acc: Record<string, PointConfig[]>, cfg) => {
    if (!acc[cfg.category]) acc[cfg.category] = [];
    acc[cfg.category].push(cfg);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const achievementTypes = [
    { value: 'INTER_COLLEGE', label: 'Inter College' },
    { value: 'INTRA_COLLEGE', label: 'Intra College' },
    { value: 'ZONAL', label: 'Zonal' },
    { value: 'STATE', label: 'State' },
    { value: 'NATIONAL', label: 'National' },
    { value: 'INTERNATIONAL', label: 'International' },
    { value: 'HACKATHON', label: 'Hackathon' },
    { value: 'PROJECT', label: 'Project Competition' },
    { value: 'PAPER', label: 'Paper Presentation' },
    { value: 'INTERNSHIP', label: 'Internship' },
    { value: 'OTHER', label: 'Other' },
  ];

  const categories = [
    { value: 'ACADEMIC', label: 'Academics' },
    { value: 'SPORTS', label: 'Sports' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Points Configuration</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configure points awarded for each achievement category</p>
        </div>
        <Button onClick={() => setCreateModalOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
          Add New
        </Button>
      </div>

      {Object.entries(grouped).map(([category, items]) => (
        <Card key={category}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge variant={category === 'ACADEMIC' ? 'info' : 'success'}>
                {category === 'ACADEMIC' ? 'Academics' : 'Sports'}
              </Badge>
              Points
            </CardTitle>
          </CardHeader>
          <div className="px-6 pb-6 space-y-3">
            {items.map((cfg) => (
              <div key={cfg.id} className="flex items-center justify-between p-4 rounded-xl bg-page-bg dark:bg-gray-800/30">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{cfg.subCategory}</p>
                  {cfg.description && <p className="text-xs text-gray-400 mt-0.5">{cfg.description}</p>}
                </div>
                <div className="flex items-center gap-3">
                  {editingId === cfg.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={editValue}
                        onChange={(e) => setEditValue(parseInt(e.target.value) || 0)}
                        className="w-20 px-3 py-1.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#27272a] text-center focus:outline-none focus:ring-2 focus:ring-blue-400/20"
                        min={0}
                        autoFocus
                      />
                      <Button size="sm" onClick={() => handleSave(cfg.id)} leftIcon={<Save className="h-3.5 w-3.5" />}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-blue-400 dark:text-blue-400">{cfg.points}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => { setEditingId(cfg.id); setEditValue(cfg.points); }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(cfg.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}

      <Modal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Create Point Configuration" size="lg">
        <div className="space-y-4">
          <Select
            label="Category"
            options={categories}
            value={createForm.category}
            onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })}
          />
          <Input
            label="Sub Category (e.g., Hackathon Winner, Internship)"
            value={createForm.subCategory}
            onChange={(e) => setCreateForm({ ...createForm, subCategory: e.target.value })}
            placeholder="Enter sub category name"
          />
          <Select
            label="Achievement Type"
            options={achievementTypes}
            value={createForm.achievementType}
            onChange={(e) => setCreateForm({ ...createForm, achievementType: e.target.value })}
          />
          <Input
            label="Points"
            type="number"
            value={createForm.points}
            onChange={(e) => setCreateForm({ ...createForm, points: parseInt(e.target.value) || 0 })}
            min={0}
          />
          <Input
            label="Description (optional)"
            value={createForm.description}
            onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
            placeholder="Brief description"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setCreateModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} isLoading={isCreating}>
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
