import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useForm } from "@inertiajs/react"
import check from "@/routes/check"

interface QRFormData {
  qr_code: string
}

// Manual Input Component
export function ManualInput() {
  const { post, processing, errors, setData, reset, data } = useForm<QRFormData>({
    qr_code: ""
  })

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault()
    if (!data.qr_code.trim()) {
      return
    }

    post(check.details.url(), {
      onFinish: () => {
        reset()
      },
      preserveScroll: true
    })
  }

  return (
    <div className="space-y-6">
        {/* Manual QR Code Input Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <Label htmlFor="qrCode" className="text-slate-200 font-medium text-sm">
          QR Code <span className="text-red-400">*</span>
        </Label>
        <div className="relative">
          <Input
            id="qrCode"
            type="text"
            required
            placeholder="Enter QR code (e.g., QR-1234567890-abc)"
            value={data.qr_code}
            onChange={(e) => setData('qr_code', e.target.value)}
            className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 h-12 focus:border-blue-500 transition-colors text-base pr-10"
            disabled={processing}
            autoComplete="off"
          />
          {data.qr_code && (
            <button
              title="clear"
              type="button"
              onClick={() => setData('qr_code', '')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-300 transition-colors"
              disabled={processing}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        {errors.qr_code && (
          <div className="flex items-center gap-2 text-red-400 text-sm mt-2">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {errors.qr_code}
          </div>
        )}
      </div>

      <Button
        type="submit"
        // onClick={handleSubmit}
        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold h-12 shadow-lg hover:shadow-xl transition-all duration-200"
        disabled={processing || !data.qr_code.trim()}
      >
        {processing ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Verifying QR Code...
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Verify QR Code
          </div>
        )}
      </Button>
      </form>

      <div className="pt-2 border-t border-slate-700/50">
        <div className="flex items-start gap-2 text-slate-400 text-xs">
          <svg
            className="w-4 h-4 flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p>
            <strong className="text-slate-300">Tip:</strong> Enter the complete QR code exactly as shown on the guest's invitation.
          </p>
        </div>
      </div>
    </div>
  )
}
