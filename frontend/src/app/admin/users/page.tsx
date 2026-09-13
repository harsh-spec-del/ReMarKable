'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Search, MoreHorizontal, UserCheck, UserX, Users as UsersIcon, List, Grid, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { api } from '@/lib/api';
import { formatDate, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const roles = [
  { value: '', label: 'All Roles' },
  { value: 'STUDENT', label: 'Student' },
  { value: 'TEACHER', label: 'Teacher' },
  { value: 'ADMIN', label: 'Admin' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', email: '', role: '', isActive: true });

  const [assignUser, setAssignUser] = useState<any>(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignMode, setAssignMode] = useState<'checkbox' | 'range'>('checkbox');
  const [studentOptions, setStudentOptions] = useState<any[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentDept, setStudentDept] = useState('');
  const [departments, setDepartments] = useState<any[]>([]);
  const [isSavingAssign, setIsSavingAssign] = useState(false);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter) params.set('role', roleFilter);
      if (search) params.set('search', search);
      params.set('page', page.toString());
      params.set('limit', '15');

      const res = await api.getUsers(params.toString());
      setUsers(res.data || []);
      setTotalPages(res.pagination?.totalPages || 1);
      setTotal(res.pagination?.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page, roleFilter, search]);

  const handleEdit = (user: any) => {
    setSelectedUser(user);
    setEditForm({ name: user.name, email: user.email, role: user.role, isActive: user.isActive });
    setEditModalOpen(true);
  };

  const handleSave = async () => {
    if (!selectedUser) return;
    try {
      await api.updateUser(selectedUser.id, editForm);
      toast.success('User updated');
      setEditModalOpen(false);
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || 'Update failed');
    }
  };

  const handleDeactivate = async (id: string) => {
    const confirmed = window.confirm('Deactivate this user? They will no longer be able to sign in.');
    if (!confirmed) return;
    try {
      await api.deleteUser(id);
      toast.success('User deactivated');
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || 'Failed');
    }
  };

  const openAssign = async (teacher: any) => {
    setAssignUser(teacher);
    setAssignModalOpen(true);
    setAssignMode('checkbox');
    setStudentSearch('');
    setStudentDept('');
    setSelectedStudentIds([]);
    setRangeStart('');
    setRangeEnd('');
    if (departments.length === 0) {
      try {
        const res = await api.getDepartments();
        setDepartments(res.data?.departments || []);
      } catch { /* ignore */ }
    }
    await fetchStudentOptions('', '', teacher.teacherProfile?.id);
  };

  const fetchStudentOptions = async (searchVal = studentSearch, deptVal = studentDept, teacherProfileId?: string) => {
    setIsLoadingStudents(true);
    try {
      const params = new URLSearchParams();
      params.set('limit', '250');
      if (searchVal) params.set('search', searchVal);
      if (deptVal) params.set('departmentId', deptVal);
      const res = await api.getStudents(params.toString());
      const list = res.data || [];
      setStudentOptions(list);
      if (teacherProfileId) {
        setSelectedStudentIds(list.filter((s: any) => s.assignedTeacherId === teacherProfileId).map((s: any) => s.id));
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load students');
    } finally {
      setIsLoadingStudents(false);
    }
  };

  const toggleStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSaveAssign = async () => {
    if (!assignUser) return;
    setIsSavingAssign(true);
    try {
      if (assignMode === 'checkbox') {
        await api.assignStudents(assignUser.id, selectedStudentIds);
        toast.success(`Assigned ${selectedStudentIds.length} students`);
      } else {
        if (!rangeStart || !rangeEnd) {
          toast.error('Enter both start and end register numbers');
          return;
        }
        const res = await api.assignStudentsByRange(assignUser.id, rangeStart, rangeEnd);
        toast.success(`Assigned ${res.data.assigned} students`);
      }
      setAssignModalOpen(false);
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || 'Assignment failed');
    } finally {
      setIsSavingAssign(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Users</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} registered users</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search users..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-[#27272a] focus:outline-none focus:ring-2 focus:ring-blue-400/20"
          />
        </div>
        <Select options={roles} value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className="w-36" />
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : users.length === 0 ? (
        <Card><EmptyState icon={<Shield className="h-8 w-8" />} title="No users found" /></Card>
      ) : (
        <div className="space-y-2">
          {users.map((u, i) => (
            <motion.div key={u.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
              <Card>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar src={null} name={u.name} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge size="sm" variant={u.role === 'STUDENT' ? 'info' : u.role === 'TEACHER' ? 'purple' : 'default'}>{u.role}</Badge>
                        {u.studentProfile && <Badge size="sm" variant="info">{u.studentProfile.registerNumber}</Badge>}
                        <Badge size="sm" variant={u.isActive ? 'success' : 'error'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                      </div>
                    </div>
                  </div>
                      <div className="flex items-center gap-2">
                        {u.teacherProfile && (
                          <Badge size="sm" variant="purple">
                            Assigned: {u.teacherProfile._count?.students ?? 0}
                          </Badge>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(u)}>Edit</Button>
                        {u.role === 'TEACHER' && (
                          <Button size="sm" variant="ghost" onClick={() => openAssign(u)}>
                            <UsersIcon className="h-4 w-4 text-emerald-500" />
                            Assign Students
                          </Button>
                        )}
                        {u.isActive && (
                          <Button size="sm" variant="ghost" onClick={() => handleDeactivate(u.id)}>
                            <UserX className="h-4 w-4 text-red-400" />
                          </Button>
                        )}
                      </div>
                </div>
              </Card>
            </motion.div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit User">
        <div className="space-y-4">
          <Input label="Name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
          <Input label="Email" type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
          <Select
            label="Role"
            options={[{ value: 'STUDENT', label: 'Student' }, { value: 'TEACHER', label: 'Teacher' }, { value: 'ADMIN', label: 'Admin' }]}
            value={editForm.role}
            onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setEditModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title={assignUser ? `Assign Students to ${assignUser.name}` : 'Assign Students'}
        size="xl"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Assign students to this teacher. Only these students will appear in the
            teacher's list and receive CGPA imports from them.
          </p>

          <div className="flex gap-4 p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <Button
              variant={assignMode === 'checkbox' ? 'primary' : 'ghost'}
              onClick={() => setAssignMode('checkbox')}
              className="flex-1 flex items-center gap-2"
            >
              <List className="h-4 w-4" />
              <span>Checkbox Select</span>
            </Button>
            <Button
              variant={assignMode === 'range' ? 'primary' : 'ghost'}
              onClick={() => setAssignMode('range')}
              className="flex-1 flex items-center gap-2"
            >
              <Grid className="h-4 w-4" />
              <span>Register Range</span>
            </Button>
          </div>

          {assignMode === 'checkbox' && (
            <>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => {
                      setStudentSearch(e.target.value);
                      fetchStudentOptions(e.target.value, studentDept, assignUser?.teacherProfile?.id);
                    }}
                    placeholder="Search students by name or register number..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-[#27272a] focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
                  />
                </div>
                <Select
                  options={[{ value: '', label: 'All Departments' }, ...departments.map((d: any) => ({ value: d.id, label: d.name }))]}
                  value={studentDept}
                  onChange={(e) => {
                    setStudentDept(e.target.value);
                    fetchStudentOptions(studentSearch, e.target.value, assignUser?.teacherProfile?.id);
                  }}
                  className="w-48"
                />
              </div>

              <div className="max-h-80 overflow-y-auto rounded-xl border border-gray-100 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
                {isLoadingStudents ? (
                  <div className="p-6 text-center text-sm text-gray-400">Loading students...</div>
                ) : studentOptions.length === 0 ? (
                  <div className="p-6 text-center text-sm text-gray-400">No students found</div>
                ) : (
                  studentOptions.map((s) => {
                    const checked = selectedStudentIds.includes(s.id);
                    const assignedToOther = s.assignedTeacherId && s.assignedTeacherId !== assignUser?.teacherProfile?.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => !assignedToOther && toggleStudent(s.id)}
                        disabled={assignedToOther}
                        className={cn(
                          'w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors',
                          checked ? 'bg-emerald-50 dark:bg-emerald-950/20' : 'hover:bg-gray-50 dark:hover:bg-gray-800/30',
                          assignedToOther && 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={cn(
                              'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                              checked
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-gray-300 dark:border-gray-600'
                            )}
                          >
                            {checked && <UserCheck className="h-3.5 w-3.5" />}
                          </span>
                          <Avatar src={null} name={s.user?.name || ''} size="sm" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                              {s.user?.name}
                            </p>
                            <p className="text-xs text-gray-400">{s.registerNumber} · {s.department?.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {s.assignedTeacher?.user?.name && (
                            <Badge size="sm" variant="purple">
                              {s.assignedTeacherId === assignUser?.teacherProfile?.id
                                ? 'This teacher'
                                : `Assigned: ${s.assignedTeacher.user.name}`}
                            </Badge>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedStudentIds.length} selected
                </p>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => setAssignModalOpen(false)}>Cancel</Button>
                  <Button onClick={handleSaveAssign} isLoading={isSavingAssign}>
                    Save Assignment
                  </Button>
                </div>
              </div>
            </>
          )}

          {assignMode === 'range' && (
            <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800/30 rounded-xl border border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="flex h-6 w-6 items-center justify-center rounded bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                  <ChevronRight className="h-3 w-3" />
                </span>
                <span>Enter register number range (e.g., 111725102060 - 111725102083)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Start Register Number"
                  type="text"
                  value={rangeStart}
                  onChange={(e) => setRangeStart(e.target.value)}
                  placeholder="e.g., 111725102060"
                />
                <Input
                  label="End Register Number"
                  type="text"
                  value={rangeEnd}
                  onChange={(e) => setRangeEnd(e.target.value)}
                  placeholder="e.g., 111725102083"
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                All students with register numbers in this inclusive range will be assigned to this teacher.
                Students already assigned to another teacher will be reassigned.
              </p>
              <div className="flex gap-3 justify-end">
                <Button variant="ghost" onClick={() => setAssignModalOpen(false)}>Cancel</Button>
                <Button onClick={handleSaveAssign} isLoading={isSavingAssign}>
                  Assign Range
                </Button>
              </div>
            </div>
          )}

        </div>
      </Modal>
    </motion.div>
  );
}
