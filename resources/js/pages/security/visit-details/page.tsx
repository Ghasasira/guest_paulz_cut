import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Invitation } from "@/types"
import { router, usePage } from "@inertiajs/react"
import { toast } from "sonner" // Use sonner instead of useToast hook
import check from "@/routes/check"
import SecurityLayout from "@/layouts/security/security-layout"



type PageProps = {
  invitation: Invitation
}

export default function GuestInformation() {
  const { props } = usePage<PageProps>()
  const { invitation } = props

  const handleCheckOut = () => {
    if (!invitation) return

    router.post(check.out.url(invitation.id), {}, {
      onSuccess: () => {
        toast.success("Guest Checked Out", {
          description: `${invitation.guest.name} has been checked out successfully at ${new Date().toLocaleTimeString()}`,
        })
      },
      onError: () => {
        toast.error("Check-out Failed", {
          description: "Unable to check out guest. Please try again.",
        })
      }
    })
  }

  const handleVerify = () => {
    if (!invitation) return

    router.post(check.in.url(invitation.id), {}, {
      onSuccess: () => {
        toast.success("Guest Verified", {
            description: `${invitation.guest.name} is authorized to enter the facility`,
        })
      },
      onError: () => {
        toast.error("Check-out Failed", {
          description: "Unable to check out guest. Please try again.",
        })
      }
    })


  }

  const handleClear = () => {
    router.visit(check.scan.url())
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "checked_in":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "checked_out":
        return "bg-slate-500/20 text-slate-400 border-slate-500/30"
      case "expected":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/30"
    }
  }

  const formatStatus = (status: string) => {
    return status.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  const isGuestActive = invitation?.status === "checked_in"

  return (
    <SecurityLayout>
    <div className="min-h-screen p-4 lg:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
      <Card className="w-full max-w-2xl border-slate-700 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 shadow-xl">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl lg:text-3xl text-white font-bold">Guest Information</CardTitle>
              <CardDescription className="text-slate-400 mt-2">
                Scanned guest details and access management
              </CardDescription>
            </div>
            <Badge variant="secondary" className={getStatusColor(invitation.status)}>
              {formatStatus(invitation.status)}
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-6">
            {/* Guest Details */}
            <div className="p-6 bg-slate-900/30 rounded-xl border border-slate-700 space-y-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-2xl font-bold text-white truncate">{invitation.guest.name}</h3>
                  <p className="text-sm text-slate-400 mt-1">{invitation.guest.company}</p>
                </div>
                <div className="flex-shrink-0 w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center border-2 border-blue-500/30">
                  <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-start py-2 border-b border-slate-700/50">
                  <span className="text-slate-400 font-medium flex-shrink-0">Host:</span>
                  <span className="text-white text-right ml-4">{invitation.invitee}</span>
                </div>
                <div className="flex justify-between items-start py-2 border-b border-slate-700/50">
                  <span className="text-slate-400 font-medium flex-shrink-0">Purpose:</span>
                  <span className="text-white text-right ml-4">{invitation.purpose}</span>
                </div>
                {invitation.checked_in_at && (
                  <div className="flex justify-between items-start py-2 border-b border-slate-700/50">
                    <span className="text-slate-400 font-medium flex-shrink-0">Check-in:</span>
                    <span className="text-white text-right ml-4">{new Date(invitation.checked_in_at).toLocaleString()}</span>
                  </div>
                )}
                {invitation.checked_out_at && (
                  <div className="flex justify-between items-start py-2 border-b border-slate-700/50">
                    <span className="text-slate-400 font-medium flex-shrink-0">Check-out:</span>
                    <span className="text-white text-right ml-4">{new Date(invitation.checked_out_at).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400 font-medium flex-shrink-0">Visitor Type:</span>
                  <Badge
                    variant="secondary"
                    className={invitation.visit_type === "invited"
                      ? "bg-purple-500/20 text-purple-400 border-purple-500/30"
                      : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                    }
                  >
                    {invitation.visit_type === "invited" ? "Invited Guest" : "Walk In Visitor"}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {isGuestActive && (
                <Button
                  onClick={handleCheckOut}
                  className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold h-12 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Check Out Guest
                  </div>
                </Button>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={handleVerify}
                  variant="outline"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white bg-transparent h-12 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Verify
                  </div>
                </Button>
                <Button
                  onClick={handleClear}
                  variant="outline"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white bg-transparent h-12 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    New Scan
                  </div>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
    </SecurityLayout>
  )
}
