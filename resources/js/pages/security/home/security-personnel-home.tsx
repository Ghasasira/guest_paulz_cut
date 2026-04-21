import React from 'react';
import { usePage, router } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Invitation } from '@/types';
import check from '@/routes/check';
import walk from '@/routes/walk';
import { toast } from 'sonner';
import SecurityLayout from '@/layouts/security/security-layout';

type PageProps = {
    onSiteGuests: Invitation[];
}

export default function SecurityPersonnelDashboard() {
    const { onSiteGuests } = usePage<PageProps>().props;

    const handleCheckOut = (invitation: Invitation) => {
        router.post(check.out.url(invitation.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Guest Checked Out", {
                    description: `${invitation.guest.name} has been checked out successfully.`
                });
            },
            onError: () => {
                toast.error("Check-out Failed", {
                    description: "Unable to check out guest. Please try again."
                });
            }
        });
    };

    const getVisitorTypeBadge = (visitType: string) => {
        return visitType === 'invited'
            ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
            : 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    };

    return (
        <SecurityLayout>
        <div className="min-h-screen p-4 lg:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-white">Security Personnel Dashboard</h1>
                    <p className="text-slate-400 mt-2">Quick access to security operations</p>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Scan QR Code */}
                    <Card className="border-slate-700 bg-gradient-to-br from-blue-900/20 via-slate-800 to-slate-900 hover:shadow-2xl transition-all duration-300 cursor-pointer group"
                        onClick={() => router.visit(check.scan.url())}
                    >
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center group-hover:bg-blue-500/30 transition-colors">
                                            <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                            </svg>
                                        </div>
                                        Scan QR Code
                                    </CardTitle>
                                    <CardDescription className="text-slate-400 mt-2">
                                        Check in or verify guests with QR codes
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>

                    {/* Register Walk-in Guest */}
                    <Card className="border-slate-700 bg-gradient-to-br from-purple-900/20 via-slate-800 to-slate-900 hover:shadow-2xl transition-all duration-300 cursor-pointer group"
                        onClick={() => router.visit(walk.in.url())}
                    >
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
                                            <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                            </svg>
                                        </div>
                                        Register Walk-in
                                    </CardTitle>
                                    <CardDescription className="text-slate-400 mt-2">
                                        Register and check in unscheduled visitors
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>
                </div>

                {/* Guests Currently On Site */}
                <Card className="border-slate-700 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl text-white flex items-center gap-2">
                            <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Guests Currently On Site
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                            Manage guests currently checked in
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {onSiteGuests.length > 0 ? (
                            <div className="space-y-3">
                                {onSiteGuests.map((invitation) => (
                                    <div
                                        key={invitation.id}
                                        className="p-4 bg-slate-900/30 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
                                    >
                                        <div className=" flex flex-col md:flex-row md:items-start md:justify-between md:gap-4">
                                            <div className="md:flex-2 min-w-0">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                                                        <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                        </svg>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-lg font-semibold text-white truncate">
                                                            {invitation.guest.name}
                                                        </h3>
                                                        <p className="text-sm text-slate-400 truncate">
                                                            {invitation.guest.company}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm mt-3">
                                                    <div className="flex justify-between sm:flex-col sm:justify-start">
                                                        <span className="text-slate-500 font-medium">Host:</span>
                                                        <span className="text-slate-300">{invitation.invitee}</span>
                                                    </div>
                                                    <div className="flex justify-between sm:flex-col sm:justify-start">
                                                        <span className="text-slate-500 font-medium">Purpose:</span>
                                                        <span className="text-slate-300 truncate">{invitation.purpose}</span>
                                                    </div>
                                                    <div className="flex justify-between sm:flex-col sm:justify-start">
                                                        <span className="text-slate-500 font-medium">Check-in Time:</span>
                                                        <span className="text-slate-300">
                                                            {invitation.checked_in_at
                                                                ? new Date(invitation.checked_in_at).toLocaleString()
                                                                : 'N/A'
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between sm:flex-col sm:justify-start items-start">
                                                        <span className="text-slate-500 font-medium">Type:</span>
                                                        <Badge variant="secondary" className={getVisitorTypeBadge(invitation.visit_type)}>
                                                            {invitation.visit_type === 'invited' ? 'Invited' : 'Walk-in'}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </div>

                                            <Button
                                                onClick={() => handleCheckOut(invitation)}
                                                className="mt-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg whitespace-nowrap"
                                            >
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                                </svg>
                                                Check Out
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <p className="text-slate-400 text-lg font-medium">No guests on site</p>
                                <p className="text-slate-500 text-sm mt-1">All guests have checked out</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
        </SecurityLayout>
    );
}
