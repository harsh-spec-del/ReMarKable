'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Trophy, Upload, X, FileText, Image, Video, Archive } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const fallbackCategories: {
  value: string;
  label: string;
  children: { value: string; label: string }[];
}[] = [
  {
    value: 'Academics',
    label: 'Academics',
    children: [
      { value: 'Hackathon Winner', label: 'Hackathon Winner (100 pts)' },
      { value: 'Hackathon Participation', label: 'Hackathon Participation (30 pts)' },
      { value: 'Internship', label: 'Internship (60 pts)' },
      { value: 'Paper Presentation', label: 'Paper Presentation (50 pts)' },
      { value: 'Project Competition', label: 'Project Competition (40 pts)' },
    ],
  },
  {
    value: 'Sports',
    label: 'Sports',
    children: [
      { value: 'Intra College', label: 'Intra College Sports (30 pts)' },
      { value: 'Inter College', label: 'Inter College Sports (60 pts)' },
      { value: 'Zonal', label: 'Zonal (90 pts)' },
      { value: 'State', label: 'State (120 pts)' },
      { value: 'National', label: 'National (180 pts)' },
      { value: 'International', label: 'International (300 pts)' },
    ],
  },
];

const fileIcons: Record<string, React.ReactNode> = {
  'application/pdf': <FileText className="h-5 w-5 text-red-400" />,
  'image': <Image className="h-5 w-5 text-blue-400" />,
  'video': <Video className="h-5 w-5 text-blue-400" />,
  'application/zip': <Archive className="h-5 w-5 text-amber-400" />,
};

export default function NewAchievementPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [parentCategories, setParentCategories] = useState(
    fallbackCategories.map((c) => ({ value: c.value, label: c.label }))
  );
  const [subCategories, setSubCategories] = useState(
    fallbackCategories.reduce<Record<string, { value: string; label: string }[]>>((acc, c) => {
      acc[c.value] = c.children;
      return acc;
    }, {})
  );
  const [form, setForm] = useState({
    title: '',
    description: '',
    organization: '',
    categoryId: '',
    subCategoryId: '',
    achievementDate: '',
  });

  useEffect(() => {
    api
      .getCategories()
      .then((res: any) => {
        const parents = res.data?.categories?.filter((c: any) => c.children?.length) || [];
        if (parents.length > 0) {
          const pMap: { value: string; label: string }[] = [];
          const sMap: Record<string, { value: string; label: string }[]> = {};
          parents.forEach((p: any) => {
            pMap.push({ value: p.id, label: p.name });
            sMap[p.id] = (p.children || []).map((child: any) => ({
              value: child.id,
              label: `${child.name} (${child.points} pts)`,
            }));
          });
          setParentCategories(pMap);
          setSubCategories(sMap);
        }
      })
      .catch(() => {});
  }, []);

  const handleParentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setForm({ ...form, categoryId: e.target.value, subCategoryId: '' });
  };

  const onDrop = useCallback((accepted: File[]) => {
    setFiles((prev) => [...prev, ...accepted]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'application/zip': ['.zip'],
      'application/x-rar-compressed': ['.rar'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'video/mp4': ['.mp4'],
    },
    maxSize: 50 * 1024 * 1024,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('organization', form.organization);
      formData.append('categoryId', form.subCategoryId);
      formData.append('achievementDate', form.achievementDate);

      files.forEach((f) => formData.append('files', f));

      const res = await api.createAchievement(formData);
      toast.success('Achievement submitted for verification!');
      router.push(`/student/achievements/${res.data.achievement.id}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit achievement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return fileIcons['image'];
    if (file.type.startsWith('video/')) return fileIcons['video'];
    if (file.type.includes('pdf')) return fileIcons['application/pdf'];
    if (file.type.includes('zip') || file.type.includes('rar')) return fileIcons['application/zip'];
    return <FileText className="h-5 w-5 text-gray-400" />;
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">New Achievement</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Submit your achievement with supporting documents for verification
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Achievement Details</CardTitle>
          </CardHeader>
          <div className="space-y-4 px-6 pb-6">
            <Input
              label="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Smart India Hackathon 2025 Winner"
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Organization"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                placeholder="e.g., Ministry of Education"
                required
              />
              <Input
                label="Date"
                type="date"
                value={form.achievementDate}
                onChange={(e) => setForm({ ...form, achievementDate: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Category"
                options={parentCategories}
                value={form.categoryId}
                onChange={handleParentChange}
                placeholder="Academics / Sports"
                required
              />
              <Select
                label="Sub Category"
                options={form.categoryId ? subCategories[form.categoryId] || [] : []}
                value={form.subCategoryId}
                onChange={(e) => setForm({ ...form, subCategoryId: e.target.value })}
                placeholder={form.categoryId ? 'Select sub category' : 'Select a category first'}
                required
                disabled={!form.categoryId}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your achievement..."
                rows={4}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 dark:border-gray-700 dark:bg-[#27272a] dark:text-gray-100 dark:placeholder:text-gray-500 transition-all duration-200 resize-none"
              />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Supporting Documents</CardTitle>
          </CardHeader>
          <div className="px-6 pb-6 space-y-4">
            <div
              {...getRootProps()}
              className={cn(
                'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200',
                isDragActive
                  ? 'border-blue-400 bg-blue-50 dark:bg-blue-600/15'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              )}
            >
              <input {...getInputProps()} />
              <Upload className="h-8 w-8 mx-auto mb-3 text-gray-400" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {isDragActive ? 'Drop files here' : 'Drag & drop files or click to browse'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                PDF, DOC, PPT, ZIP, RAR, PNG, JPG, MP4 (up to 50MB)
              </p>
            </div>

            {files.length > 0 && (
              <div className="space-y-2">
                {files.map((file, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-xl bg-page-bg dark:bg-gray-800/30"
                  >
                    <div className="flex items-center gap-3">
                      {getFileIcon(file)}
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate max-w-[200px]">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-400">{formatSize(file.size)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFiles(files.filter((_, j) => j !== i))}
                      className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting} leftIcon={<Trophy className="h-4 w-4" />}>
            Submit for Verification
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
