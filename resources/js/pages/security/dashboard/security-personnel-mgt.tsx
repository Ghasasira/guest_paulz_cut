import React, { useState } from 'react';
import { usePage, useForm, router } from '@inertiajs/react';
import { User } from '@/types';
import securitypersonel from '@/routes/securitypersonel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import SecurityLayout from '@/layouts/security/security-layout';

type PageProps = {
    users: User[];
}

export default function UserManagement() {
    const { users } = usePage<PageProps>().props;
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    // Form for creating new user
    const { data: createData, setData: setCreateData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        role: 'security personnel',
        password: '',
        password_confirmation: '',
    });

    // Form for editing user
    const { data: editData, setData: setEditData, put, processing: editProcessing, errors: editErrors } = useForm({
        name: '',
        email: '',
        role: 'security personnel',
        password: '',
        password_confirmation: '',
    });

    // Handle create user
    const handleCreateUser = (e: React.FormEvent) => {
        e.preventDefault();
        post(securitypersonel.store.url(), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowCreateModal(false);
                toast.success("User Created", {
                    description: "New user has been created successfully."
                });
            },
            onError: () => {
                toast.error("Creation Failed", {
                    description: "Failed to create user. Please check the form."
                });
            }
        });
    };

    // Handle edit user
    const handleEditUser = (e: React.FormEvent) => {
         e.preventDefault();
        if (!editingUser) return;

        put(securitypersonel.update.url(editingUser!.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowEditModal(false);
                setEditingUser(null);
                toast.success("User Updated", {
                    description: "User information has been updated successfully."
                });
            },
            onError: () => {
                toast.error("Update Failed", {
                    description: "Failed to update user. Please check the form."
                });
            }
        });
    };

    // Handle activation/deactivation
    const toggleUserStatus = (user: User) => {
        router.put(securitypersonel.toggleStatus.url(user.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    user.isActive ? "User Deactivated" : "User Activated",
                    {
                        description: `${user.name} has been ${user.isActive ? 'deactivated' : 'activated'}.`
                    }
                );
            }
        });
    };

    // Open edit modal
    const openEditModal = (user: User) => {
        setEditingUser(user);
        setEditData({
            name: user.name,
            email: user.email,
            role: user.role,
            password: '',
            password_confirmation: '',
        });
        setShowEditModal(true);
    };

    // Role options
    const roleOptions = [
        { value: 'security personnel', label: 'Security Personnel' },
    ];

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'admin':
                return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
            case 'manager':
                return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            default:
                return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
        }
    };

    return (
        <SecurityLayout>
        <div className="min-h-screen p-4 lg:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl lg:text-4xl font-bold text-white">User Management</h1>
                        <p className="text-slate-400 mt-2">Manage security personnel accounts</p>
                    </div>
                    <Button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add New User
                    </Button>
                </div>

                {/* Users Table Card */}
                <Card className="border-slate-700 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-white">Security Personnel</CardTitle>
                        <CardDescription className="text-slate-400">
                            View and manage all security personnel accounts
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {users.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-700">
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                User
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                Role
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-700">
                                        {users.map((user) => (
                                            <tr key={user.id} className="hover:bg-slate-800/50 transition-colors">
                                                <td className="px-4 py-4">
                                                    <div>
                                                        <div className="text-sm font-semibold text-white">
                                                            {user.name}
                                                        </div>
                                                        <div className="text-xs text-slate-400">
                                                            {user.email}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <Badge variant="secondary" className={getRoleBadgeColor(user.role)}>
                                                        {roleOptions.find(r => r.value === user.role)?.label || user.role}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <Badge
                                                        variant="secondary"
                                                        className={
                                                            user.is_active
                                                                ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                                                : 'bg-red-500/20 text-red-400 border-red-500/30'
                                                        }
                                                    >
                                                        {user.is_active ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-4 text-right space-x-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => openEditModal(user)}
                                                        className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                                                    >
                                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => toggleUserStatus(user)}
                                                        className={
                                                            user.is_active
                                                                ? 'text-red-400 hover:text-red-300 hover:bg-red-500/10'
                                                                : 'text-green-400 hover:text-green-300 hover:bg-green-500/10'
                                                        }
                                                    >
                                                        {user.is_active ? 'Deactivate' : 'Activate'}
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                </div>
                                <p className="text-slate-400 text-lg font-medium">No users found</p>
                                <p className="text-slate-500 text-sm mt-1">Create your first user to get started</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Create User Modal */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-2xl">Create New User</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Add a new security personnel account
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateUser} className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label htmlFor="create-name" className="text-slate-200">Name</Label>
                            <Input
                                id="create-name"
                                type="text"
                                value={createData.name}
                                onChange={e => setCreateData('name', e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                required
                            />
                            {errors.name && <p className="text-sm text-red-400">{errors.name}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="create-email" className="text-slate-200">Email</Label>
                            <Input
                                id="create-email"
                                type="email"
                                value={createData.email}
                                onChange={e => setCreateData('email', e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                required
                            />
                            {errors.email && <p className="text-sm text-red-400">{errors.email}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="create-role" className="text-slate-200">Role</Label>
                            <Select value={createData.role} onValueChange={(value) => setCreateData('role', value)}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-800 border-slate-700">
                                    {roleOptions.map(option => (
                                        <SelectItem key={option.value} value={option.value} className="text-white">
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.role && <p className="text-sm text-red-400">{errors.role}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="create-password" className="text-slate-200">Password</Label>
                            <Input
                                id="create-password"
                                type="password"
                                value={createData.password}
                                onChange={e => setCreateData('password', e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                required
                            />
                            {errors.password && <p className="text-sm text-red-400">{errors.password}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="create-password-confirm" className="text-slate-200">Confirm Password</Label>
                            <Input
                                id="create-password-confirm"
                                type="password"
                                value={createData.password_confirmation}
                                onChange={e => setCreateData('password_confirmation', e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                required
                            />
                        </div>

                        <div className="flex justify-end space-x-3 pt-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => setShowCreateModal(false)}
                                className="text-slate-400 hover:text-white"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                            >
                                {processing ? 'Creating...' : 'Create User'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit User Modal */}
            <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
                <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-2xl">Edit User</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Update user information
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditUser} className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-name" className="text-slate-200">Name</Label>
                            <Input
                                id="edit-name"
                                type="text"
                                value={editData.name}
                                onChange={e => setEditData('name', e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                required
                            />
                            {editErrors.name && <p className="text-sm text-red-400">{editErrors.name}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-email" className="text-slate-200">Email</Label>
                            <Input
                                id="edit-email"
                                type="email"
                                value={editData.email}
                                onChange={e => setEditData('email', e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                required
                            />
                            {editErrors.email && <p className="text-sm text-red-400">{editErrors.email}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-role" className="text-slate-200">Role</Label>
                            <Select value={editData.role} onValueChange={(value) => setEditData('role', value)}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-800 border-slate-700">
                                    {roleOptions.map(option => (
                                        <SelectItem key={option.value} value={option.value} className="text-white">
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {editErrors.role && <p className="text-sm text-red-400">{editErrors.role}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-password" className="text-slate-200">
                                New Password <span className="text-slate-500 text-xs">(leave blank to keep current)</span>
                            </Label>
                            <Input
                                id="edit-password"
                                type="password"
                                value={editData.password}
                                onChange={e => setEditData('password', e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                            />
                            {editErrors.password && <p className="text-sm text-red-400">{editErrors.password}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-password-confirm" className="text-slate-200">Confirm Password</Label>
                            <Input
                                id="edit-password-confirm"
                                type="password"
                                value={editData.password_confirmation}
                                onChange={e => setEditData('password_confirmation', e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                            />
                        </div>

                        <div className="flex justify-end space-x-3 pt-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => {
                                    setShowEditModal(false);
                                    setEditingUser(null);
                                }}
                                className="text-slate-400 hover:text-white"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={editProcessing}
                                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                            >
                                {editProcessing ? 'Updating...' : 'Update User'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
        </SecurityLayout>
    );
}
