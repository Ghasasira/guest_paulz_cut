import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { router, usePage } from "@inertiajs/react"
import { Invitation } from "@/types"
import SecurityLayout from "@/layouts/security/security-layout"
import { Button } from "@/components/ui/button"
import check from "@/routes/check"
import { toast } from "sonner"

type PageProps= {
    onSiteGuests:number,
    invitedReceivedGuests:number,
    expectedGuests:number,
    totalTodayGuests:number,
    expectedGuestsList:Invitation[],
    onSiteGuestsList: Invitation[],
}

export default function SecurityDashboard() {
  const {props} = usePage<PageProps>()
  const {onSiteGuests,invitedReceivedGuests, expectedGuests, totalTodayGuests, onSiteGuestsList, expectedGuestsList} = props
//   const [checkedInGuests, setCheckedInGuests] = useState<Guest[]>([])
//   const [expectedGuests, setExpectedGuests] = useState<Guest[]>([])
//   const [todayGuests, setTodayGuests] = useState<Guest[]>([])

//   useEffect(() => {
//     const loadData = () => {
//       setCheckedInGuests(GuestStorage.getCheckedInGuests())
//       setExpectedGuests(GuestStorage.getExpectedGuests())
//       setTodayGuests(GuestStorage.getTodayGuests())
//     }

//     loadData()
//     const interval = setInterval(loadData, 5000)
//     return () => clearInterval(interval)
//   }, [])

//   const arrivedExpected = todayGuests.filter(
//     (g) => g.status === "checked-in" && g.visitDate === new Date().toISOString().split("T")[0],
//   )

  const arrivalRate = expectedGuests > 0
    ? Math.round(( invitedReceivedGuests/ (expectedGuests)) * 100)
    : 0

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

  return (
    <SecurityLayout>
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">
              Security Dashboard
            </h1>
            <p className="text-slate-400 text-sm sm:text-base">
              Real-time overview of facility access and guest status
            </p>
          </div>
          <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg px-4 py-2 border border-slate-700">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-slate-300">Live updating</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 lg:mb-8">
        <Card className="border-slate-700 bg-gradient-to-br from-blue-600/20 to-blue-800/20 backdrop-blur-lg border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription className="text-slate-300 text-sm font-medium">
                Currently On-Site
              </CardDescription>
              <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <CardTitle className="text-3xl lg:text-4xl text-white mt-2">
              {onSiteGuests}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-400 uppercase tracking-wide">Active guests</p>
          </CardContent>
        </Card>

        <Card className="border-slate-700 bg-gradient-to-br from-green-600/20 to-green-800/20 backdrop-blur-lg border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription className="text-slate-300 text-sm font-medium">
                Expected Today
              </CardDescription>
              <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <CardTitle className="text-3xl lg:text-4xl text-white mt-2">
              {expectedGuests}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-400 uppercase tracking-wide">Pending arrival</p>
          </CardContent>
        </Card>

        <Card className="border-slate-700 bg-gradient-to-br from-purple-600/20 to-purple-800/20 backdrop-blur-lg border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription className="text-slate-300 text-sm font-medium">
                Arrival Progress
              </CardDescription>
              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <CardTitle className="text-3xl lg:text-4xl text-white mt-2">
              {invitedReceivedGuests}/{expectedGuests}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="w-full bg-slate-700/50 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${arrivalRate}%` }}
                ></div>
              </div>
              <p className="text-xs text-slate-400">
                {arrivalRate}% arrived
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-700 bg-gradient-to-br from-orange-600/20 to-orange-800/20 backdrop-blur-lg border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription className="text-slate-300 text-sm font-medium">
                Total Today
              </CardDescription>
              <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <CardTitle className="text-3xl lg:text-4xl text-white mt-2">
              {totalTodayGuests}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-400 uppercase tracking-wide">All visits</p>
          </CardContent>
        </Card>
      </div>

      {/* Guest Lists */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
        {/* Currently On-Site */}
        <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-lg border-0 shadow-xl">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl text-white">Currently On-Site</CardTitle>
                <CardDescription className="text-slate-400">
                  Guests currently checked in to the facility
                </CardDescription>
              </div>
              <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">
                {onSiteGuests} Active
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[400px] lg:h-[500px]">
              <div className="p-4 lg:p-6">
                {onSiteGuests > 0 ? (
                  <div className="space-y-4">
                    {onSiteGuestsList.map((guest) => (
                      <div
                        key={guest.id}
                        className="group p-4 bg-slate-900/50 rounded-xl border border-slate-700 hover:border-slate-500 hover:bg-slate-800/50 transition-all duration-300"
                        >
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-white text-lg truncate">{guest.guest.name}</h4>
                            {/* <p className="text-sm text-slate-400 mt-1">{guest.guest.phone}</p> */}
                            </div>
                            <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30 whitespace-nowrap">
                            Active
                            </Badge>
                        </div>

                        <div className="space-y-2 text-sm mb-4">
                            <div className="flex items-center gap-3 text-slate-300">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span className="truncate">Visiting: {guest.invitee}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-300">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <span className="line-clamp-1">{guest.purpose}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-500 text-xs">
                            <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Checked in: {new Date(guest.checked_in_at!).toLocaleString()}</span>
                            </div>
                        </div>

                        <Button
                            onClick={() => handleCheckOut(guest)}
                            className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Check Out Guest
                        </Button>
                        </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <p className="text-slate-400 text-lg mb-2">No guests currently on-site</p>
                    <p className="text-slate-500 text-sm">Guests will appear here once they check in</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Expected Arrivals */}
        <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-lg border-0 shadow-xl">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl text-white">Expected Arrivals</CardTitle>
                <CardDescription className="text-slate-400">
                  Guests scheduled to arrive today
                </CardDescription>
              </div>
              <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                {expectedGuests} Pending
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[400px] lg:h-[500px]">
              <div className="p-4 lg:p-6">
                {expectedGuests > 0 ? (
                  <div className="space-y-4">
                    {expectedGuestsList.map((guest) => (
                      <div
                        key={guest.id}
                        className="group p-4 bg-slate-900/50 rounded-xl border border-slate-700 hover:border-slate-500 hover:bg-slate-800/50 transition-all duration-300"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-white text-lg truncate">{guest.guest.name}</h4>
                            {/* <p className="text-sm text-slate-400 mt-1">{guest.guest.phone}</p> */}
                          </div>
                          <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 whitespace-nowrap">
                            Pending
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-3 text-slate-300">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span className="truncate">Visiting: {guest.invitee}</span>
                          </div>
                          <div className="flex items-center gap-3 text-slate-300">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <span className="line-clamp-1">{guest.purpose}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-slate-400 text-lg mb-2">No expected arrivals today</p>
                    <p className="text-slate-500 text-sm">Scheduled guests will appear here</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
    </SecurityLayout>
  )
}
