import { motion } from "motion/react";
import { Camera, Upload, MapPin, CheckCircle, Loader } from "lucide-react";
import { useState, useRef } from "react";
import { supabase } from "../../../utils/supabaseClient";

export function DashboardHome() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<{ pred_class: string; confidence: number } | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [attachLocation, setAttachLocation] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setPrediction(null);
      setStatusMessage(null);
      await processImage(file);
    }
  };

  const processImage = async (file: File) => {
  setIsProcessing(true);
  setStatusMessage("Processing image...");
  try {
    const formData = new FormData();
    formData.append('image', file);  // ✅ Matches Flask

    const response = await fetch('http://localhost:5000/predict', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data?.error || 'Prediction failed');
    }

    const data = await response.json();
    setPrediction({ 
      pred_class: data.label,  // Flask: "label" → React: "pred_class"
      confidence: data.confidence 
    });
    setStatusMessage(null);
  } catch (error: any) {
    setStatusMessage(`Error: ${error.message}`);
  } finally {
    setIsProcessing(false);
  }
};


  const handleCaptureLocation = () => {
    if ('geolocation' in navigator) {
      setStatusMessage("Getting location...");
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setAttachLocation(true);
          setStatusMessage(null);
        },
        (error) => {
          setStatusMessage(`Location error: ${error.message}`);
        }
      );
    } else {
      setStatusMessage("Geolocation not supported by this browser.");
    }
  };

  const handleSubmit = async () => {
  if (!imageFile || !prediction) return;

  setIsProcessing(true);
  setStatusMessage("📤 Uploading & logging...");

  try {
    // 1. Generate unique filename
    const fileExt = imageFile.name.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `scan_${Date.now()}.${fileExt}`;

    console.log("📁 Uploading to bucket: waste-images");

    // 2. Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('waste-images')  // ✅ Bucket name
      .upload(fileName, imageFile, {
        cacheControl: '3600',  // 1hr cache
        upsert: false
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    console.log("✅ Upload success:", uploadData.path);

    // 3. Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('waste-images')
      .getPublicUrl(uploadData.path);

    console.log("🔗 Public URL:", publicUrl);

    // 4. Save to database
    const lat = attachLocation && location ? location.lat : null;
    const lng = attachLocation && location ? location.lng : null;

    const { error: dbError } = await supabase
      .from('waste_logs')
      .insert([{
        image_url: publicUrl,
        predicted_class: prediction.pred_class,
        confidence: prediction.confidence,
        latitude: lat,
        longitude: lng,
        city: location ? `${lat?.toFixed(4)}, ${lng?.toFixed(4)}` : null,
        timestamp: new Date().toISOString()
      }]);

    if (dbError) {
      console.error("DB error:", dbError);
      throw new Error(`Database error: ${dbError.message}`);
    }

    console.log("✅ Database saved!");

    // 5. Optional: Email notification
    try {
      await supabase.functions.invoke('send-email-notification', {
        body: {
          to: 'tanukuakhil2006@gmail.com',
          image_url: publicUrl,
          predicted_class: prediction.pred_class,
          confidence: prediction.confidence
        }
      });
      console.log("📧 Email sent!");
    } catch (emailError) {
      console.warn("Email failed (non-critical):", emailError);
    }

    setStatusMessage("✅ Log saved successfully!");
    
  } catch (error: any) {
    console.error("Submit error:", error);
    setStatusMessage(`❌ Error: ${error.message}`);
  } finally {
    setIsProcessing(false);
  }
};

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-12 sm:space-y-16"
    >
      {/* Header */}
      <header className="pb-6 sm:pb-8 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-light tracking-tight mb-2">Dashboard</h1>
            <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm">Scan or upload to classify waste</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 border border-neutral-200 dark:border-neutral-800 rounded-full text-xs">
            <div className={`w-1.5 h-1.5 rounded-full ${location ? 'bg-green-500' : 'bg-neutral-400'}`} />
            <span className="text-neutral-600 dark:text-neutral-400">{location ? 'Location enabled' : 'Location off'}</span>
          </div>
        </div>
      </header>

      {/* Action Cards */}
      <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          id="cameraInput"
          onChange={handleFileChange}
        />

        {/* Scan Card */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.3 }}
          onClick={() => document.getElementById('cameraInput')?.click()}
          className="group relative overflow-hidden bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-8 cursor-pointer hover:border-black dark:hover:border-white transition-all"
        >
          <div className="flex flex-col h-full">
            <div className="mb-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-black dark:group-hover:bg-white transition-colors">
                <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-600 dark:text-neutral-400 group-hover:text-white dark:group-hover:text-black transition-colors" />
              </div>
              <h3 className="text-xl sm:text-2xl font-light tracking-tight mb-2">Live scan</h3>
              <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm leading-relaxed">
                Use your camera to scan waste in real-time
              </p>
            </div>
            <div className="mt-auto">
              <button className="w-full py-2.5 sm:py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl text-xs sm:text-sm hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors pointer-events-none">
                Open camera
              </button>
            </div>
          </div>
        </motion.div>

        {/* Upload Card */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.3 }}
          onClick={() => fileInputRef.current?.click()}
          className="group relative overflow-hidden bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-8 cursor-pointer hover:border-black dark:hover:border-white transition-all"
        >
          <div className="flex flex-col h-full">
            <div className="mb-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-black dark:group-hover:bg-white transition-colors">
                <Upload className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-600 dark:text-neutral-400 group-hover:text-white dark:group-hover:text-black transition-colors" />
              </div>
              <h3 className="text-xl sm:text-2xl font-light tracking-tight mb-2">Upload image</h3>
              <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm leading-relaxed">
                Choose an existing photo from your device
              </p>
            </div>
            <div className="mt-auto">
              <button className="w-full py-2.5 sm:py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl text-xs sm:text-sm hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors pointer-events-none">
                Choose file
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Results Section */}
      {(previewUrl || statusMessage) && (
        <section className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg sm:text-xl font-light tracking-tight mb-6">Analysis Results</h2>
          
          <div className="flex flex-col md:flex-row gap-6">
            {previewUrl && (
              <div className="w-full md:w-1/3 aspect-square rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
            
            <div className="flex-1 flex flex-col justify-center space-y-6">
              {statusMessage && (
                <div className={`p-4 rounded-xl text-sm ${
                  statusMessage.includes("Error") ? "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400" :
                  statusMessage === "Log saved and email sent." ? "bg-green-50 text-green-600 dark:bg-green-950/50 dark:text-green-400" :
                  "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
                }`}>
                  <div className="flex items-center gap-2">
                    {isProcessing && <Loader className="w-4 h-4 animate-spin" />}
                    {statusMessage === "Log saved and email sent." && <CheckCircle className="w-4 h-4" />}
                    {statusMessage}
                  </div>
                </div>
              )}

              {prediction && (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-neutral-500 mb-1">Prediction Output Format</p>
                    <p className="text-xl font-medium">Predicted: {prediction.pred_class} ({prediction.confidence}%)</p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleCaptureLocation}
                        disabled={isProcessing}
                        className="flex items-center gap-2 px-4 py-2 bg-neutral-100 dark:bg-neutral-900 rounded-lg text-sm hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors disabled:opacity-50"
                      >
                        <MapPin className="w-4 h-4" />
                        Capture Location
                      </button>
                      {location && (
                        <span className="text-sm text-neutral-500">
                          {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                        </span>
                      )}
                    </div>
                    
                    {location && (
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={attachLocation}
                          onChange={(e) => setAttachLocation(e.target.checked)}
                          className="rounded border-neutral-300 pointer-events-auto"
                          disabled={isProcessing}
                        />
                        Attach coordinates to this scan
                      </label>
                    )}
                  </div>

                  <div className="pt-4">
                    <button
                      onClick={handleSubmit}
                      disabled={isProcessing || statusMessage === "Log saved and email sent."}
                      className="w-full sm:w-auto px-8 py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl text-sm font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? "Processing..." : "Submit Log & Notify"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </motion.div>
  );
}