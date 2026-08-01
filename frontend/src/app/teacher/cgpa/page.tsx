'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet, Download, CheckCircle, XCircle, RefreshCw, Database } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function CGPAImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length > 0) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
  });

  const handleDownloadTemplate = async () => {
    setIsDownloading(true);
    try {
      const blob = await api.downloadCGPATemplate();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cgpa-template.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Template downloaded');
    } catch (error: any) {
      toast.error(error.message || 'Download failed');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.uploadCGPA(formData);
      setResults(res.data.results);
      toast.success('CGPA import completed!');
    } catch (error: any) {
      toast.error(error.message || 'Import failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">CGPA Import</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Upload an Excel sheet to bulk update CGPA for your assigned students
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload Excel File</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            variant="outline"
            onClick={handleDownloadTemplate}
            isLoading={isDownloading}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Download Template (Your Students)
          </Button>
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
              {file ? file.name : 'Drag & drop Excel file or click to browse'}
            </p>
            <p className="text-xs text-gray-400 mt-1">.xlsx, .xls, .csv files</p>
          </div>

          <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-600/15 border border-blue-100 dark:border-blue-800/30">
            <p className="text-xs font-semibold text-blue-400 dark:text-blue-400 uppercase tracking-wider mb-2">Required Columns</p>
            <p className="text-xs text-blue-600 dark:text-blue-300">
              Your file must have these columns (download the template above for a pre-filled sheet):
              <br />
              <strong>RegisterNumber</strong> - Student register number
              <br />
              <strong>CGPA</strong> - CGPA value (e.g., 8.5)
              <br />
              <strong>Semester</strong> - Semester number (optional, defaults to 1)
              <br />
              <strong>AcademicYear</strong> - e.g., 2025 (optional)
              <br />
              Rows for students not assigned to you will be rejected.
            </p>
          </div>

          {file && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-page-bg dark:bg-gray-800/30">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-5 w-5 text-emerald-500" />
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{file.name}</p>
                  <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <Button size="sm" onClick={handleUpload} isLoading={isUploading} leftIcon={<Database className="h-4 w-4" />}>
                Import
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {results && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader>
              <CardTitle>Import Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20">
                  <CheckCircle className="h-6 w-6 mx-auto text-emerald-500 mb-1" />
                  <p className="text-2xl font-bold text-emerald-600">{results.success}</p>
                  <p className="text-xs text-emerald-500">New</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-blue-50 dark:bg-blue-950/20">
                  <RefreshCw className="h-6 w-6 mx-auto text-blue-500 mb-1" />
                  <p className="text-2xl font-bold text-blue-600">{results.updated || 0}</p>
                  <p className="text-xs text-blue-500">Updated</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-red-50 dark:bg-red-950/20">
                  <XCircle className="h-6 w-6 mx-auto text-red-500 mb-1" />
                  <p className="text-2xl font-bold text-red-600">{results.failed}</p>
                  <p className="text-xs text-red-500">Failed</p>
                </div>
              </div>

              {results.errors?.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Failed Rows ({results.errors.length})
                  </p>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {results.errors.map((err: any, i: number) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/40"
                      >
                        <span className="text-xs text-gray-600 dark:text-gray-300 truncate">
                          {String(err.reason || 'Unknown error')}
                        </span>
                        <Badge variant={String(err.reason || '').includes('Not assigned') ? 'error' : 'warning'} size="sm">
                          Row {i + 1}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {results.missing?.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Missing Students ({results.missing.length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {results.missing.map((reg: string) => (
                      <Badge key={reg} variant="error" size="sm">{reg}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
