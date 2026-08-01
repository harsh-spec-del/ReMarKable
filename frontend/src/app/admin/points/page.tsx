'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Save } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { PointConfig } from '@/types';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

export default function AdminPointsPage() {
  const [configs, setConfigs] = useState<PointConfig[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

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

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Points Configuration</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configure points awarded for each achievement category</p>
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
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </motion.div>
  );
}
