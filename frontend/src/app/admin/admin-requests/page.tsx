'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock, Mail, User, Shield } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { Pagination } from '@/components/ui/Pagination';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('status', statusFilter);
      params.set('page', page.toString());
      params.set('limit', '10');
      const res = await api.getAdminRequests(params.toString());
      setRequests(res.data.requests || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load requests');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, [page, statusFilter]);

  const handleApprove = async (id: string) => {
    const confirmed = window.confirm('Approve this admin request? The user will be able to log in as admin immediately.');
    if (!confirmed) return;
    setIsProcessing(true);
    try {
      await api.approveAdminRequest(id);
      toast.success('Admin request approved');
      fetchRequests();
    } catch (error: any) {
      toast.error(error.message || 'Approval failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const openReject = (req: any) => {
    setSelectedRequest(req);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    setIsProcessing(true);
    try {
      await api.rejectAdminRequest(selectedRequest.id, rejectReason);
      toast.success('Admin request rejected');
      setRejectModalOpen(false);
      setSelectedRequest(null);
      setRejectReason('');
      fetchRequests();
    } catch (error: any) {
      toast.error(error.message || 'Rejection failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const statusColors: Record<string, string> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'error',
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Admin Requests</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage admin access requests</p>
        </div>
      </div>

      <div className="flex gap-2">
        {['PENDING', 'APPROVED', 'REJECTED'].map((s) => (
          <Button
            key={s}
            variant={statusFilter === s ? 'primary' : 'ghost'}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className="text-sm"
          >
            {s} {total > 0 && <span className="ml-1 px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-700 rounded-full">
              {requests.filter(r => r.status === s).length}
            </span>}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : requests.length === 0 ? (
        <Card>
          <EmptyState icon={<Shield className="h-8 w-8" />} title="No requests found" description="No admin requests with this status" />
        </Card>
      ) : (
        <Card>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {requests.map((req, i) => (
              <motion.div key={req.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl bg-gray-100 dark:bg-gray-800/50`}>
                      <User className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-gray-100">{req.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{req.email}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-2">
                        <Mail className="h-3 w-3" /> Employee ID: {req.employeeId}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center sm:items-center gap-3 sm:ml-4">
                    <Badge variant={statusColors[req.status] as any} size="lg">
                      {req.status}
                    </Badge>
                    <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
                      Requested: {formatDate(req.requestedAt)}
                    </span>
                    {req.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleApprove(req.id)} leftIcon={<CheckCircle className="h-3.5 w-3.5" />}>
                          Approve
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => openReject(req)} className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30">
                          <XCircle className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    }}
                    {req.status === 'REJECTED' && req.rejectionReason && (
                      <span className="text-xs text-red-500 dark:text-red-400 max-w-xs truncate" title={req.rejectionReason}>
                        Reason: {req.rejectionReason}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </Card>
      )}

      <Modal isOpen={rejectModalOpen} onClose={() => setRejectModalOpen(false)} title="Reject Admin Request" size="lg">
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Rejecting request for <strong>{selectedRequest?.name}</strong> ({selectedRequest?.email})
          </p>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Rejection reason (required)..."
            rows={4}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 dark:border-gray-700 dark:bg-[#27272a] dark:text-gray-100 dark:placeholder:text-gray-500 transition-all duration-200 resize-none"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => { setRejectModalOpen(false); setSelectedRequest(null); setRejectReason(''); }}>Cancel</Button>
            <Button onClick={handleReject} isLoading={isProcessing} className="bg-red-500 hover:bg-red-600">
              Reject
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}