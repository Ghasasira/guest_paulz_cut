import type React from "react"
import { useState, useCallback, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { debounce } from "lodash";
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Guest, WalkinGuest } from "@/types"
import { router, useForm, usePage } from "@inertiajs/react"
import walk from "@/routes/walk";
import { useToast } from "@/hooks/use-toast";
import SecurityLayout from "@/layouts/security/security-layout";


type CheckinProps= {
  search_results: Guest[];
  msg?: string
}

export default function CheckInForm() {
  const { toast } = useToast()
  const { props } = usePage<CheckinProps>()
  const { search_results = [], msg } = props
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const { data, setData, post, processing, errors, reset } = useForm<WalkinGuest>({
    name: "",
    phone: "",
    company: "",
    visit_purpose: "",
    invitee: ""
  })

  // Debounced search function
  const debouncedSearchRef = useRef(
  debounce((keyword) => {
    router.get('/register-guest', { keyword }, {
      preserveState: true,
      preserveScroll: true,
      onFinish: () => setIsSearching(false),
    });
  }, 300)
);

const debouncedSearch = useCallback(
  (keyword:string) => debouncedSearchRef.current(keyword),
  []
);

  // Handle search input changes
  const handleSearchChange = (value: string) => {
    if (value.length > 1) {
      setIsSearching(true);
      console.log(isSearching);
      debouncedSearch(value);
    }
  };

  const handleSelectSuggestion = (guest: Guest) => {
    setSelectedGuest(guest)
    setData({
      name: guest.name,
      phone: guest.phone || "",
      company: guest.company || "",
      visit_purpose: "",
      invitee: ""
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    post(walk.reg.url(), {
            onFinish: () => reset(),
            preserveScroll: true
        })
  }

  useEffect(() => {
        if(msg)
        {
            toast({
            title: "✅ Guest Verified",
            description: msg,
            })
        }
    }, []);


  return (
    <SecurityLayout>
    <Card className="shadow-xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl text-white font-bold">Check In Guest</CardTitle>
            <CardDescription className="text-white mt-2">
              Register new visitors or returning guests
            </CardDescription>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {/* Name Field with Suggestions */}
          <div className="space-y-3 relative">
            <Label htmlFor="name" className="text-white font-medium text-sm">
              Full Name *
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter guest full name"
              value={data.name}
              onChange={(e) => {
                const value = e.target.value
                setData("name", value)
                handleSearchChange(value)
                setSelectedGuest(null)
              }}
              required
              className="border-slate-600 text-white placeholder:text-slate-500 h-12 focus:border-blue-500 transition-colors"
              autoComplete="off"
              disabled={processing}
            />
            {errors.name && <p className="text-sm text-red-600 mt-2">{errors.name}</p>}

            {/* Suggestions Dropdown */}
            {!selectedGuest && search_results.length > 0 && data.name.length > 1 && (
              <div className="absolute z-20 w-full mt-2 bg-slate-800 border border-slate-600 rounded-xl shadow-2xl max-h-60 overflow-auto backdrop-blur-lg">
                <div className="p-3 text-sm text-white border-b border-slate-700 rounded-t-xl">
                  Similar guests found ({search_results.length})
                </div>
                {search_results.map((guest) => (
                  <button
                    key={guest.id}
                    type="button"
                    onClick={() => handleSelectSuggestion(guest)}
                    className="w-full text-left p-4 hover:bg-slate-700/50 transition-all duration-200 border-b border-slate-700 last:border-0 group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-semibold group-hover:text-blue-300 transition-colors truncate">
                          {guest.name}
                        </div>
                        <div className="text-sm text-white mt-1 truncate">{guest.phone}</div>
                      </div>
                      <Badge variant="secondary" className="bg-blue-600/20 text-blue-400 border-blue-600/30 group-hover:scale-105 transition-transform">
                        Returning
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Returning Visitor Notice */}
          {selectedGuest && (
            <div className="p-4 bg-blue-600/10 border border-blue-600/30 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <div className="text-blue-400 font-medium text-sm">Returning visitor detected</div>
                  <div className="text-blue-300/80 text-xs mt-1">Previous details have been loaded for quick check-in.</div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Phone Field */}
            <div className="space-y-3">
              <Label htmlFor="phone" className="text-white font-medium text-sm">
                Phone Number *
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={data.phone}
                onChange={(e) => setData("phone", e.target.value)}
                required
                className="border-slate-600 text-white placeholder:text-slate-500 h-12 focus:border-blue-500 transition-colors"
                disabled={processing}
              />
              {errors.phone && <p className="text-sm text-red-600 mt-2">{errors.phone}</p>}
            </div>

            {/* Host Field */}
            <div className="space-y-3">
              <Label htmlFor="host" className="text-white font-medium text-sm">
                Host / Person to Visit *
              </Label>
              <Input
                id="host"
                type="text"
                placeholder="Enter host name or department"
                value={data.invitee}
                onChange={(e) => setData("invitee", e.target.value)}
                required
                className="border-slate-600 text-white placeholder:text-slate-500 h-12 focus:border-blue-500 transition-colors"
                disabled={processing}
              />
              {errors.invitee && <p className="text-sm text-red-600 mt-2">{errors.invitee}</p>}
            </div>
          </div>

          {/* Reason Field */}
          <div className="space-y-3">
            <Label htmlFor="reason" className="text-white font-medium text-sm">
              Reason for Visit *
            </Label>
            <Textarea
              id="reason"
              placeholder="Please describe the purpose of this visit..."
              value={data.visit_purpose}
              onChange={(e) => setData("visit_purpose", e.target.value)}
              required
              className="border-slate-600 text-white placeholder:text-slate-500 min-h-24 resize-none focus:border-blue-500 transition-colors"
              disabled={processing}
            />
            {errors.visit_purpose && <p className="text-sm text-red-600 mt-2">{errors.visit_purpose}</p>}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset()
                setSelectedGuest(null)
              }}
              disabled={processing}
              className="flex-1 border-slate-600 hover:bg-slate-700 hover:text-white transition-colors h-12"
            >
              Clear Form
            </Button>
            <Button
              type="submit"
              disabled={processing}
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold h-12 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {processing ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Checking In...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Check In Guest
                </div>
              )}
            </Button>
          </div>

          {/* Form Helper Text */}
          <div className="text-center">
            <p className="text-xs text-slate-500">
              All fields marked with * are required. Returning guests will be automatically detected.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
    </SecurityLayout>
  )
}
