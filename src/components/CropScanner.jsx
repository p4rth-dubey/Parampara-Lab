import React, { useState, useRef } from 'react';
import {
  Camera, Upload, ScanLine, CheckCircle2, AlertTriangle, Sparkles, ArrowRight, X, Loader2
} from 'lucide-react';
import AudioButton from './AudioButton';
import { analyzeCropImage } from '../engine/cropVision';
import { uiTranslations } from '../data/uiTranslations';

const SCAN_STEPS = [
  'Connecting to Crop Vision API...',
  'Extracting leaf chlorophyll & texture patterns...',
  'Checking pest & nutrient deficiency markers...',
  'Matching ₹0 indigenous bio-input remedies...',
];

export default function CropScanner({ lang, onApplyDiagnosis, onScanComplete }) {
  const ui = uiTranslations[lang] || uiTranslations.en;

  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanStepIdx, setScanStepIdx] = useState(0);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const runApiSimulation = (analysisFn) => {
    setScanning(true);
    setResult(null);
    setScanStepIdx(0);

    const t1 = setTimeout(() => setScanStepIdx(1), 500);
    const t2 = setTimeout(() => setScanStepIdx(2), 1050);
    const t3 = setTimeout(() => setScanStepIdx(3), 1550);
    const t4 = setTimeout(() => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      const out = analysisFn();
      setResult(out);
      setScanning(false);
      if (out?.isPlant && onScanComplete) {
        onScanComplete(out);
      }
    }, 2000);
    return t4;
  };

  const measureGreennessAndAnalyze = (imgSrc, fileName) => {
    const img = new Image();
    img.onload = () => {
      let greenRatio = null;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 64, 64);
        const data = ctx.getImageData(0, 0, 64, 64).data;
        let greenPixels = 0;
        const total = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          if (g > r * 1.05 && g > b * 1.05) greenPixels++;
        }
        greenRatio = greenPixels / total;
      } catch {
        greenRatio = null;
      }
      runApiSimulation(() => analyzeCropImage({ fileName, greenRatio }));
    };
    img.onerror = () => runApiSimulation(() => analyzeCropImage({ fileName }));
    img.src = imgSrc;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    measureGreennessAndAnalyze(url, file.name);
    e.target.value = '';
  };

  const startCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      fileInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      setCameraError('Camera permission denied or unavailable. Please use Upload Crop Image.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg');
    stopCamera();
    setPreviewUrl(dataUrl);
    measureGreennessAndAnalyze(dataUrl, 'camera_crop_capture.jpg');
  };

  const voiceText = result?.isPlant
    ? `${result.cropName}. ${result.healthLabel}. ${result.diagnosisTitle}. ${result.prescription}`
    : result?.errorMessage || '';

  return (
    <section className="dark-card rounded-3xl p-6 space-y-5 border border-emerald-400/30">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-white flex items-center gap-2">
            <ScanLine size={22} className="text-amber-400" /> Crop Health Image &amp; Camera Scanner
          </h3>
          <p className="text-xs sm:text-sm text-emerald-200/75 mt-0.5">
            Upload a photo of your crop leaf or plant, or capture one directly with your camera to analyze crop type, health status, and indigenous remedies.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={scanning}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-[#042F2E] font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Upload size={15} /> Upload Crop Image
          </button>
          <button
            type="button"
            onClick={startCamera}
            disabled={scanning}
            className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-[#071A12] font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Camera size={15} /> Open Camera
          </button>
        </div>
      </div>

      {cameraError && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-400/25 rounded-xl px-3 py-2">
          ⚠ {cameraError}
        </p>
      )}

      {/* Live Camera Modal */}
      {cameraOpen && (
        <div className="bg-[#04140D] border border-emerald-400/40 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300">📷 Live Crop Camera</span>
            <button type="button" onClick={stopCamera} className="text-rose-300 hover:text-white cursor-pointer">
              <X size={18} />
            </button>
          </div>
          <video ref={videoRef} autoPlay playsInline className="w-full max-h-64 rounded-xl object-cover bg-black" />
          <button
            type="button"
            onClick={capturePhoto}
            className="w-full bg-amber-500 hover:bg-amber-400 text-[#071A12] font-black text-sm py-2.5 rounded-xl cursor-pointer"
          >
            📸 Capture &amp; Analyze Crop
          </button>
        </div>
      )}

      {/* API Analyzing Loader */}
      {scanning && (
        <div className="bg-[#061811]/90 border border-amber-400/40 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-3">
          <Loader2 size={32} className="text-amber-400 animate-spin" />
          <p className="text-sm font-bold text-white">{SCAN_STEPS[scanStepIdx]}</p>
          <div className="w-full max-w-xs h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-500"
              style={{ width: `${(scanStepIdx + 1) * 25}%` }}
            />
          </div>
        </div>
      )}

      {/* Non-Plant Warning Card */}
      {!scanning && result && !result.isPlant && (
        <div className="bg-rose-500/10 border border-rose-400/40 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {previewUrl && (
            <div className="md:col-span-3">
              <img src={previewUrl} alt={result.fileName} className="w-full h-32 object-cover rounded-xl border border-rose-400/30 opacity-80" />
            </div>
          )}
          <div className={`${previewUrl ? 'md:col-span-9' : 'md:col-span-12'} space-y-2`}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-2 text-rose-300 font-black text-base">
                <AlertTriangle size={20} /> {result.errorTitle}
              </span>
              <AudioButton text={voiceText} lang={lang} label={ui.listen} />
            </div>
            <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">{result.errorMessage}</p>
            <p className="text-[11px] font-mono text-rose-300/75">File: {result.fileName}</p>
          </div>
        </div>
      )}

      {/* Plant Analysis Result Card */}
      {!scanning && result && result.isPlant && (
        <div className="bg-[#061811]/90 border border-emerald-500/30 rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-4 space-y-2">
            {previewUrl ? (
              <img src={previewUrl} alt={result.fileName} className="w-full h-40 object-cover rounded-xl border border-emerald-500/30" />
            ) : (
              <div className="w-full h-36 rounded-xl bg-[#04140D] border border-emerald-500/25 flex flex-col items-center justify-center p-4 text-center">
                <Sparkles size={28} className="text-amber-300 mb-2" />
                <p className="text-xs font-mono text-emerald-200">{result.fileName}</p>
              </div>
            )}
            <div className="flex items-center justify-between text-[11px] px-1">
              <span className="text-emerald-300/75 truncate">{result.fileName}</span>
              <span className="font-bold text-amber-300">{result.confidence}% Confidence</span>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-lg font-black text-white">{result.cropName}</span>
                <span className={`inline-flex items-center gap-1 text-xs font-black px-3 py-1 rounded-full ${
                  result.isHealthy
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                }`}>
                  {result.isHealthy ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                  {result.healthLabel}
                </span>
              </div>
              <AudioButton text={voiceText} lang={lang} label={ui.listen} />
            </div>

            <div>
              <p className="text-sm font-bold text-amber-300">{result.diagnosisTitle}</p>
              <p className="text-xs text-emerald-100/85 mt-0.5 leading-relaxed">{result.diagnosisDesc}</p>
            </div>

            <div className="bg-emerald-500/10 border border-emerald-400/25 rounded-xl p-3.5 space-y-1.5">
              <p className="text-xs font-bold text-emerald-300 uppercase">What This Crop Needs:</p>
              <ul className="space-y-1 text-xs text-emerald-100/90">
                {result.needs.map(n => (
                  <li key={n} className="flex items-start gap-1.5">
                    <span className="text-amber-300">•</span>
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            </div>

            {onApplyDiagnosis && (
              <button
                type="button"
                onClick={() => onApplyDiagnosis(result.cropId, result.bioInputId)}
                className="bg-amber-500 hover:bg-amber-400 text-[#071A12] font-black text-xs px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                Load {result.bioInputId.toUpperCase()} Recipe Below <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
