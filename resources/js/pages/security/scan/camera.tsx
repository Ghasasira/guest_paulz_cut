import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useForm } from "@inertiajs/react"
import check from "@/routes/check"
import { useEffect, useRef, useState } from "react"
import { Html5Qrcode } from "html5-qrcode"

interface QRFormData {
  qr_code: string
}

export function CameraScanner() {
  const { post, processing, errors, setData, reset } = useForm<QRFormData>({
    qr_code: ""
  })

  const [isScanning, setIsScanning] = useState(false)
  const [scannerError, setScannerError] = useState<string | null>(null)
  const [scannedCode, setScannedCode] = useState<string | null>(null)
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null)

  const scannerRef = useRef<Html5Qrcode | null>(null)
  const isInitializingRef = useRef(false)
  const isMountedRef = useRef(true)

  // Check camera permissions on component mount
  useEffect(() => {
    isMountedRef.current = true
    checkCameraPermissions()

    return () => {
      isMountedRef.current = false
      cleanupScanner()
    }
  }, [])

  const checkCameraPermissions = async () => {
    try {
      // Check if browser supports media devices
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setScannerError("Camera access is not supported in this browser")
        return
      }

      // Test camera permissions
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      stream.getTracks().forEach(track => track.stop())
      setHasCameraPermission(true)
    } catch (err) {
      console.error("Camera permission error:", err)
      if (err === "NotAllowedError") {
        setScannerError("Camera access denied. Please allow camera permissions and try again.")
      } else if (err === "NotFoundError") {
        setScannerError("No camera found on this device.")
      } else {
        setScannerError("Unable to access camera. Please check your permissions.")
      }
      setHasCameraPermission(false)
    }
  }

  const cleanupScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
        await scannerRef.current.clear()
      } catch (error) {
        // Ignore cleanup errors
        console.debug("Scanner cleanup error:", error)
      } finally {
        scannerRef.current = null
      }
    }
    setIsScanning(false)
  }

  const startScanning = async () => {
    if (isInitializingRef.current || !isMountedRef.current) return

    try {
      isInitializingRef.current = true
      setScannerError(null)
      setScannedCode(null)

      // Clean up any existing scanner
      await cleanupScanner()

      setIsScanning(true)

      // Small delay to ensure DOM is ready
      await new Promise(r => setTimeout(r, 100))

      if (!isMountedRef.current) return

      scannerRef.current = new Html5Qrcode("qr-reader")

      // Get available cameras
      const devices = await Html5Qrcode.getCameras()

      if (!devices.length) {
        throw new Error("No cameras found on this device")
      }

      // Prefer back camera if available
      const backCamera = devices.find(d =>
        d.label.toLowerCase().includes("back") ||
        d.label.toLowerCase().includes("rear") ||
        d.label.toLowerCase().includes("environment")
      )

      const cameraId = backCamera ? backCamera.id : devices[0].id

      await scannerRef.current.start(
        cameraId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        (decodedText: string) => {
          if (!isMountedRef.current) return

          const code = decodedText.trim()
          setScannedCode(code)
          setData('qr_code', code)


          // Stop scanning but keep camera ready for reuse
          if (scannerRef.current && isMountedRef.current) {
            scannerRef.current.stop().catch(() => {})
            setIsScanning(false)
          }
        },
        (errorMessage: string) => {
          // Ignore common scanning errors that are part of normal operation
          if (!errorMessage.includes("No MultiFormat Readers")) {
            console.debug("QR scanning error:", errorMessage)
          }
        }
      )
    } catch (err) {
      console.error("Scanner error:", err)
      if (isMountedRef.current) {
        setScannerError("Failed to start camera scanner")
        setIsScanning(false)
      }
    } finally {
      if (isMountedRef.current) {
        isInitializingRef.current = false
      }
    }
  }

  const stopScanning = async () => {
    await cleanupScanner()
  }

  const submitCode = () => {
    if (!scannedCode) return

    post(check.details.url(), {
    //   data: { qr_code: scannedCode },
      onFinish: () => {
        reset()
        setScannedCode(null)
      },
      onError: () => {
        // Keep the scanned code visible if there's an error
      }
    })
  }

  const rescan = async () => {
    setScannedCode(null)
    setScannerError(null)
    await startScanning()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-slate-200 font-medium text-sm">Camera Scanner</Label>

        {isScanning && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={stopScanning}
            className="border-red-500/50 text-red-400 hover:bg-red-500/10"
          >
            Stop Scanning
          </Button>
        )}
      </div>

      {/* PERMISSION & ERROR STATES */}
      {hasCameraPermission === false && (
        <div className="text-center p-6 bg-red-500/10 border border-red-500/20 rounded-xl">
          <h3 className="text-red-400 font-semibold text-lg mb-2">Camera Access Required</h3>
          <p className="text-slate-300 text-sm mb-4">
            This feature requires camera access. Please enable camera permissions in your browser settings and refresh the page.
          </p>
          <Button
            onClick={checkCameraPermissions}
            variant="outline"
            className="border-red-500/50 text-red-400"
          >
            Retry Camera Access
          </Button>
        </div>
      )}

      {/* BEFORE SCAN UI */}
      {!isScanning && !scannedCode && hasCameraPermission !== false && (
        <div className="text-center p-8 bg-slate-900/30 rounded-xl border-2 border-dashed border-slate-600">
          <h3 className="text-white font-semibold text-lg mb-2">Ready to Scan</h3>
          <p className="text-slate-400 text-sm mb-4 max-w-md mx-auto">
            Click the button below to activate your camera and scan a QR code.
          </p>
          <Button
            onClick={startScanning}
            disabled={processing}
            //  hasCameraPermission === false}
          >
            Start Camera Scanner
          </Button>
        </div>
      )}

      {/* SCANNER VIEW */}
      {isScanning && (
        <div className="relative rounded-xl overflow-hidden bg-black">
          <div id="qr-reader" className="w-full min-h-[300px]" />
          {/* <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-blue-500/90 text-white px-4 py-2 rounded-full text-sm font-medium">
            Position QR code within frame
          </div> */}
          <div className="absolute inset-0 border-2 border-blue-400/50 pointer-events-none" />
        </div>
      )}

      {/* PREVIEW & CONFIRM */}
      {scannedCode && (
        <div className="p-4 bg-slate-800 border border-slate-600 rounded-lg space-y-3">
          <p className="text-slate-300 text-sm font-medium">Scanned Code:</p>
          <div className="bg-slate-900 p-3 rounded border border-slate-700">
            <p className="text-white font-mono text-sm break-all text-center">
              {scannedCode}
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              onClick={submitCode}
              disabled={processing}
              className="bg-green-600 hover:bg-green-700 text-white flex-1 font-medium"
            >
              {processing ? "Submitting..." : "Submit Code"}
            </Button>
            <Button
              variant="outline"
              onClick={rescan}
              disabled={processing}
              className="border-slate-500 text-slate-300 hover:bg-slate-700 flex-1"
            >
              Scan Again
            </Button>
          </div>
        </div>
      )}

      {/* ERRORS */}
      {scannerError && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-400 text-sm font-medium">{scannerError}</p>
          {scannerError.includes("permission") && (
            <Button
              onClick={checkCameraPermissions}
              variant="outline"
              size="sm"
              className="mt-2 border-red-500/50 text-red-400 hover:bg-red-500/10"
            >
              Check Permissions Again
            </Button>
          )}
        </div>
      )}

      {errors.qr_code && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-400 text-sm font-medium">{errors.qr_code}</p>
        </div>
      )}
    </div>
  )
}
