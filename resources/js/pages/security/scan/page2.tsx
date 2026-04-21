import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useForm } from "@inertiajs/react"
import check from "@/routes/check"
import SecurityLayout from "@/layouts/security/security-layout"
import { useEffect, useRef, useState } from "react"
import { Html5Qrcode } from "html5-qrcode"

interface QRFormData {
  qr_code: string
}

export default function QRScanner() {
  // Separate form for manual input
  const manualForm = useForm<QRFormData>({
    qr_code: ""
  })

  // Separate form for camera scan
  const cameraForm = useForm<QRFormData>({
    qr_code: ""
  })

  const [isScanning, setIsScanning] = useState<boolean>(false)
  const [scannerError, setScannerError] = useState<string | null>(null)
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const isInitializingRef = useRef<boolean>(false)

  const handleManualSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault()
    if (!manualForm.data.qr_code.trim()) {
      return
    }

    manualForm.post(check.details.url(), {
      onFinish: () => {
        manualForm.reset()
      },
      preserveScroll: true,
      onError: () => {
        // Handle errors if needed
      }
    })
  }

  const startScanning = async (): Promise<void> => {
    if (isInitializingRef.current) {
      return
    }

    try {
      isInitializingRef.current = true
      setScannerError(null)

      // Clean up existing scanner if any
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop()
          await scannerRef.current.clear()
        } catch (err) {
          console.log("No active scanner to stop", err)
        }
        scannerRef.current = null
      }

      setIsScanning(true)

      // Wait a bit for cleanup
      await new Promise(resolve => setTimeout(resolve, 100))

      // Create new scanner instance
      scannerRef.current = new Html5Qrcode("qr-reader")

      // Get available cameras first
      const devices = await Html5Qrcode.getCameras()

      if (!devices || devices.length === 0) {
        throw new Error("No cameras found on this device")
      }

      console.log("Available cameras:", devices)

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        disableFlip: false
      }

      // Try to start with environment camera first, fallback to any camera
      const backCamera = devices.find(device =>
        device.label.toLowerCase().includes('back') ||
        device.label.toLowerCase().includes('rear') ||
        device.label.toLowerCase().includes('environment')
      )

      const cameraId = backCamera ? backCamera.id : devices[0].id

      // Start the scanner
      await scannerRef.current.start(
        cameraId,
        config,
        async (decodedText: string) => {
          // Prevent duplicate scans of the same code
          if (decodedText === lastScannedCode) {
            return
          }

          const trimmedCode = decodedText.trim()
          console.log("QR Code scanned:", trimmedCode)
          setLastScannedCode(trimmedCode)

          // Set the camera form data
          cameraForm.setData('qr_code', trimmedCode)

          // Stop scanning
          try {
            if (scannerRef.current) {
              await scannerRef.current.stop()
              scannerRef.current.clear()
              scannerRef.current = null
              setIsScanning(false)
              isInitializingRef.current = false
            }
          } catch (err) {
            console.error("Error stopping scanner after scan:", err)
            setIsScanning(false)
            isInitializingRef.current = false
          }

          // Submit the camera form with the scanned code
          cameraForm.post(check.details.url(), {
            // data: { qr_code: trimmedCode },
            onFinish: () => {
              cameraForm.reset()
              setLastScannedCode(null)
            },
            preserveScroll: true
          })
        },
        (errorMessage: string) => {
          // This fires continuously while scanning, so we don't show these errors
          console.log("Scanning...", errorMessage)
        }
      )

      setIsScanning(true)
      isInitializingRef.current = false
    } catch (err) {
      console.error("Error starting scanner:", err)
      isInitializingRef.current = false

      let errorMsg = "Failed to access camera. "

      if (err instanceof DOMException) {
        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          errorMsg += "Please grant camera permissions in your browser settings and reload the page."
        } else if (err.name === "NotFoundError") {
          errorMsg += "No camera found on this device."
        } else if (err.name === "NotReadableError") {
          errorMsg += "Camera is already in use by another application."
        } else if (err.name === "NotSupportedError") {
          errorMsg += "Camera access is not supported on this browser. Try using HTTPS or a different browser."
        } else {
          errorMsg += `${err.name}: ${err.message}`
        }
      } else if (err instanceof Error) {
        errorMsg += err.message
      } else {
        errorMsg += "An unexpected error occurred. Please try again."
      }

      setScannerError(errorMsg)
      setIsScanning(false)
    }
  }

  const stopScanning = async (): Promise<void> => {
    try {
      if (scannerRef.current && isScanning) {
        await scannerRef.current.stop()
        scannerRef.current.clear()
        setIsScanning(false)
      }
    } catch (err) {
      console.error("Error stopping scanner:", err)
      setIsScanning(false)
    }
  }

  const handleStopScanning = async (): Promise<void> => {
    await stopScanning()
    setScannerError(null)
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop()
          .then(() => scannerRef.current?.clear())
          .catch(err => console.log("Cleanup error:", err))
      }
    }
  }, [])

  return (
    <SecurityLayout>
      <div className="min-h-screen p-4 lg:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <Card className="w-full max-w-2xl border-slate-700 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 shadow-xl">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl lg:text-3xl text-white font-bold">
                  QR Code Scanner
                </CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  Scan or enter guest QR codes for verification
                </CardDescription>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                  />
                </svg>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Camera Scanner Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-slate-200 font-medium text-sm">
                  Camera Scanner
                </Label>
                {isScanning && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleStopScanning}
                    className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    Stop Scanning
                  </Button>
                )}
              </div>

              {!isScanning ? (
                <div className="flex flex-col items-center justify-center p-8 bg-slate-900/30 rounded-xl border-2 border-dashed border-slate-600 hover:border-slate-500 transition-colors cursor-pointer">
                  <div className="w-20 h-20 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 border border-blue-500/20">
                    <svg
                      className="w-10 h-10 text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-2">Ready to Scan</h3>
                  <p className="text-slate-400 text-center text-sm mb-4 max-w-md">
                    Click the button below to activate your camera and scan QR codes automatically
                  </p>
                  <Button
                    type="button"
                    onClick={startScanning}
                    disabled={cameraForm.processing || manualForm.processing}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    Start Camera Scanner
                  </Button>
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden bg-black">
                  <div id="qr-reader" className="w-full min-h-[300px]"></div>
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-blue-500/90 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 shadow-lg">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      Position QR code within frame
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-slate-900/80 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-medium">
                      {cameraForm.processing ? "Verifying..." : "Scanning..."}
                    </div>
                  </div>
                </div>
              )}

              {scannerError && (
                <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                  <svg
                    className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div className="flex-1">
                    <p className="text-red-400 text-sm font-medium mb-1">Camera Error</p>
                    <p className="text-red-400/80 text-xs">{scannerError}</p>
                  </div>
                  <button
                    title="scn"
                    onClick={() => setScannerError(null)}
                    className="text-red-400 hover:text-red-300 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}

              {cameraForm.errors.qr_code && (
                <div className="flex items-center gap-2 text-red-400 text-sm">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {cameraForm.errors.qr_code}
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-400 font-medium">
                  or enter manually
                </span>
              </div>
            </div>

            {/* Manual QR Code Input Form */}
            <form onSubmit={handleManualSubmit} className="space-y-6">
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
                    value={manualForm.data.qr_code}
                    onChange={(e) => manualForm.setData('qr_code', e.target.value)}
                    className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 h-12 focus:border-blue-500 transition-colors text-base pr-10"
                    disabled={manualForm.processing || isScanning}
                    autoComplete="off"
                  />
                  {manualForm.data.qr_code && (
                    <button
                      title="qrscn"
                      type="button"
                      onClick={() => manualForm.setData('qr_code', '')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-300 transition-colors"
                      disabled={manualForm.processing}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
                {manualForm.errors.qr_code && (
                  <div className="flex items-center gap-2 text-red-400 text-sm mt-2">
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {manualForm.errors.qr_code}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold h-12 shadow-lg hover:shadow-xl transition-all duration-200"
                disabled={manualForm.processing || !manualForm.data.qr_code.trim() || isScanning}
              >
                {manualForm.processing ? (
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

            {/* Help Text */}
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
                  <strong className="text-slate-300">Tip:</strong> Use the camera scanner for quick verification or manually enter the QR code if scanning fails.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </SecurityLayout>
  )
}
