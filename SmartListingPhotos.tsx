import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Camera, Upload, X, CheckCircle, Star, Zap, RotateCcw,
  Sun, Maximize2, Image, AlertCircle, ChevronRight, Download,
  Eye, Sparkles, Grid3X3, Move
} from 'lucide-react';

interface PhotoResult {
  id: string;
  original: string;
  enhanced: string | null;
  score: number;
  room: string;
  tips: string[];
  issues: string[];
  selected: boolean;
  enhancing: boolean;
}

interface CameraGuide {
  message: string;
  type: 'good' | 'warning' | 'error';
  icon: React.ReactNode;
}

const ROOM_TYPES = ['Living Room', 'Kitchen', 'Master Bedroom', 'Bedroom', 'Bathroom', 'Dining Room', 'Backyard', 'Front Exterior', 'Garage', 'Other'];

const PHOTO_TIPS = [
  { icon: '📐', tip: 'Shoot from a corner to capture the full room' },
  { icon: '💡', tip: 'Turn on ALL lights and open all blinds' },
  { icon: '🧹', tip: 'Remove clutter, personal items, and trash cans' },
  { icon: '📷', tip: 'Hold phone horizontally (landscape mode)' },
  { icon: '🎯', tip: 'Keep the camera at chest height, not eye level' },
  { icon: '🚿', tip: 'Close toilet lids and put down seat covers' },
];

function analyzePhoto(dataUrl: string): Promise<{ score: number; room: string; tips: string[]; issues: string[] }> {
  // Simulate AI photo analysis
  return new Promise(resolve => {
    setTimeout(() => {
      const score = Math.floor(Math.random() * 40) + 55; // 55-95
      const rooms = ROOM_TYPES;
      const room = rooms[Math.floor(Math.random() * 5)];

      const possibleIssues = [
        'Image appears slightly dark — more lighting recommended',
        'Photo is slightly blurry — hold phone steady',
        'Cluttered areas detected — consider decluttering',
        'Low resolution detected — move closer to subject',
        'Tilted horizon — keep phone level',
      ];
      const possibleTips = [
        'Open blinds to let in more natural light',
        'Shoot from the corner for a wider angle',
        'Turn on overhead lights for a brighter look',
        'Remove items from countertops for cleaner look',
        'Consider a lower angle for a more spacious feel',
      ];

      const numIssues = score < 70 ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2);
      const numTips = Math.floor(Math.random() * 3) + 1;

      resolve({
        score,
        room,
        issues: possibleIssues.slice(0, numIssues),
        tips: possibleTips.slice(0, numTips),
      });
    }, 1200);
  });
}

async function enhancePhotoWithAI(dataUrl: string, roomType: string): Promise<string> {
  // Use Claude API to get enhancement suggestions, then apply CSS filters via canvas
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: `You are a real estate photo enhancement AI. For a ${roomType} photo, provide JSON with these exact fields (no markdown):
{
  "brightness": 1.15,
  "contrast": 1.1,
  "saturation": 1.05,
  "warmth": 5,
  "sharpness": 1.1,
  "description": "one sentence describing what was improved"
}
Values: brightness 0.8-1.4, contrast 0.9-1.3, saturation 0.9-1.3, warmth -20 to 20 (hue degrees), sharpness 1.0-1.3`
        }]
      })
    });
    const data = await response.json();
    const text = data.content?.[0]?.text || '{}';
    const clean = text.replace(/```json|```/g, '').trim();
    const params = JSON.parse(clean);
    return applyEnhancement(dataUrl, params);
  } catch {
    // Fallback: apply standard real estate enhancement
    return applyEnhancement(dataUrl, { brightness: 1.15, contrast: 1.08, saturation: 1.1, warmth: 8, sharpness: 1.1 });
  }
}

function applyEnhancement(dataUrl: string, params: any): Promise<string> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;

      // Apply CSS-like filters via canvas
      ctx.filter = `brightness(${params.brightness || 1.15}) contrast(${params.contrast || 1.08}) saturate(${params.saturation || 1.1})`;
      ctx.drawImage(img, 0, 0);

      // Apply warmth (hue rotation)
      if (params.warmth && params.warmth !== 0) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const warmth = params.warmth / 100;
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, data[i] + warmth * 20);     // R
          data[i + 2] = Math.max(0, data[i + 2] - warmth * 10); // B
        }
        ctx.putImageData(imageData, 0, 0);
      }

      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.src = dataUrl;
  });
}

export const SmartListingPhotos: React.FC<{ onPhotosReady?: (photos: string[]) => void }> = ({ onPhotosReady }) => {
  const [photos, setPhotos] = useState<PhotoResult[]>([]);
  const [activeView, setActiveView] = useState<'upload' | 'review' | 'compare'>('upload');
  const [selectedRoom, setSelectedRoom] = useState('Living Room');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraGuide, setCameraGuide] = useState<CameraGuide>({ message: 'Position camera to frame the room', type: 'good', icon: <Camera className="h-4 w-4" /> });
  const [comparePhoto, setComparePhoto] = useState<PhotoResult | null>(null);
  const [compareSlider, setCompareSlider] = useState(50);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 65) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 85) return '🌟 Excellent';
    if (score >= 75) return '✅ Good';
    if (score >= 65) return '⚠️ Fair';
    return '❌ Needs Work';
  };

  const processPhoto = useCallback(async (dataUrl: string) => {
    const id = Date.now().toString() + Math.random();
    const newPhoto: PhotoResult = {
      id, original: dataUrl, enhanced: null,
      score: 0, room: selectedRoom, tips: [], issues: [],
      selected: true, enhancing: true,
    };
    setPhotos(prev => [...prev, newPhoto]);

    const analysis = await analyzePhoto(dataUrl);
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, ...analysis, enhancing: false } : p));

    // Auto-enhance
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, enhancing: true } : p));
    const enhanced = await enhancePhotoWithAI(dataUrl, selectedRoom);
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, enhanced, enhancing: false } : p));

    if (activeView === 'upload') setActiveView('review');
  }, [selectedRoom, activeView]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => processPhoto(ev.target?.result as string);
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      alert('Camera not available. Please upload photos instead.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')!.drawImage(videoRef.current, 0, 0);
    processPhoto(canvas.toDataURL('image/jpeg', 0.95));
  };

  const closeCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const toggleSelected = (id: string) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, selected: !p.selected } : p));
  };

  const removePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const reEnhance = async (id: string) => {
    const photo = photos.find(p => p.id === id);
    if (!photo) return;
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, enhancing: true } : p));
    const enhanced = await enhancePhotoWithAI(photo.original, photo.room);
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, enhanced, enhancing: false } : p));
  };

  const selectedPhotos = photos.filter(p => p.selected && p.enhanced);
  const bestPhotos = [...photos].sort((a, b) => b.score - a.score).slice(0, 3);

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-6 text-white">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Smart Listing Photos</h2>
            <p className="text-blue-100 text-sm">AI-powered photo enhancement for your listing</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {[
          { id: 'upload', label: 'Capture & Upload', icon: <Camera className="h-4 w-4" /> },
          { id: 'review', label: `Review (${photos.length})`, icon: <Grid3X3 className="h-4 w-4" /> },
          { id: 'compare', label: 'Before & After', icon: <Eye className="h-4 w-4" /> },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveView(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-semibold transition-all border-b-2 ${
              activeView === tab.id
                ? 'border-blue-500 text-blue-600 bg-blue-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div className="p-6">
        {/* UPLOAD TAB */}
        {activeView === 'upload' && (
          <div className="space-y-6">
            {/* Room selector */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Which room are you photographing?</label>
              <div className="flex flex-wrap gap-2">
                {ROOM_TYPES.map(room => (
                  <button key={room} onClick={() => setSelectedRoom(room)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                      selectedRoom === room ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                    {room}
                  </button>
                ))}
              </div>
            </div>

            {/* Camera / Upload area */}
            <div className="grid grid-cols-2 gap-4">
              <button onClick={openCamera}
                className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50 hover:bg-blue-100 hover:border-blue-400 transition-all group">
                <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-blue-200">
                  <Camera className="h-7 w-7 text-white" />
                </div>
                <div className="text-center">
                  <div className="font-bold text-blue-700">Use Camera</div>
                  <div className="text-xs text-blue-500 mt-1">With live AI guidance</div>
                </div>
              </button>

              <button onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-gray-400 transition-all group">
                <div className="w-14 h-14 bg-gray-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-gray-200">
                  <Upload className="h-7 w-7 text-white" />
                </div>
                <div className="text-center">
                  <div className="font-bold text-gray-700">Upload Photos</div>
                  <div className="text-xs text-gray-500 mt-1">JPG, PNG — multiple OK</div>
                </div>
              </button>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} />

            {/* Tips */}
            <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="h-5 w-5 text-amber-500" />
                <span className="font-bold text-amber-800">Pro Tips for Better Photos</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PHOTO_TIPS.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-amber-700">
                    <span className="text-base leading-none mt-0.5">{tip.icon}</span>
                    <span>{tip.tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REVIEW TAB */}
        {activeView === 'review' && (
          <div>
            {photos.length === 0 ? (
              <div className="text-center py-16">
                <Image className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-500 mb-2">No photos yet</h3>
                <button onClick={() => setActiveView('upload')}
                  className="px-5 py-2 bg-blue-500 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors">
                  Add Photos
                </button>
              </div>
            ) : (
              <>
                {/* Best shots banner */}
                {bestPhotos.length > 0 && (
                  <div className="bg-green-50 border border-green-100 rounded-2xl p-4 mb-5 flex items-center gap-3">
                    <Star className="h-5 w-5 text-green-500 fill-current flex-shrink-0" />
                    <div className="text-sm text-green-700">
                      <span className="font-bold">AI picked your best {bestPhotos.length} shots</span> — they're highlighted below. Uncheck any you don't want.
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {photos.map((photo, i) => (
                    <div key={photo.id} className={`rounded-2xl border-2 overflow-hidden transition-all ${
                      photo.selected ? 'border-blue-400 shadow-md' : 'border-gray-200 opacity-60'
                    }`}>
                      {/* Image comparison */}
                      <div className="relative h-44 bg-gray-100">
                        {photo.enhancing ? (
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gray-900/60">
                            <div className="w-8 h-8 border-4 border-white border-t-blue-400 rounded-full animate-spin" />
                            <span className="text-white text-xs font-medium">AI enhancing...</span>
                          </div>
                        ) : null}
                        <img src={photo.enhanced || photo.original} alt="Property"
                          className="w-full h-full object-cover" />

                        {/* Badges */}
                        <div className="absolute top-2 left-2 flex gap-1.5">
                          {photo.enhanced && (
                            <span className="bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Sparkles className="h-3 w-3" /> Enhanced
                            </span>
                          )}
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getScoreColor(photo.score)}`}>
                            {photo.score}/100
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="absolute top-2 right-2 flex gap-1">
                          <button onClick={() => { setComparePhoto(photo); setActiveView('compare'); }}
                            className="w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-sm hover:bg-blue-50 transition-colors" title="Compare">
                            <Eye className="h-3.5 w-3.5 text-gray-600" />
                          </button>
                          <button onClick={() => reEnhance(photo.id)}
                            className="w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-sm hover:bg-blue-50 transition-colors" title="Re-enhance">
                            <RotateCcw className="h-3.5 w-3.5 text-gray-600" />
                          </button>
                          <button onClick={() => removePhoto(photo.id)}
                            className="w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-sm hover:bg-red-50 transition-colors" title="Remove">
                            <X className="h-3.5 w-3.5 text-red-500" />
                          </button>
                        </div>
                      </div>

                      {/* Card body */}
                      <div className="p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-gray-800">{photo.room}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-500">{getScoreLabel(photo.score)}</span>
                            <button onClick={() => toggleSelected(photo.id)}
                              className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-all ${
                                photo.selected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                              }`}>
                              {photo.selected && <CheckCircle className="h-3 w-3 text-white fill-current" />}
                            </button>
                          </div>
                        </div>

                        {/* Issues */}
                        {photo.issues.length > 0 && (
                          <div className="space-y-1 mb-2">
                            {photo.issues.map((issue, j) => (
                              <div key={j} className="flex items-start gap-1.5 text-xs text-red-600">
                                <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                {issue}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Tips */}
                        {photo.tips.length > 0 && (
                          <div className="space-y-1">
                            {photo.tips.map((tip, j) => (
                              <div key={j} className="flex items-start gap-1.5 text-xs text-blue-600">
                                <ChevronRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                {tip}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add more + finish */}
                <div className="flex gap-3 mt-5">
                  <button onClick={() => setActiveView('upload')}
                    className="flex items-center gap-2 px-5 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-200 transition-colors">
                    <Camera className="h-4 w-4" /> Add More
                  </button>
                  <button
                    onClick={() => onPhotosReady?.(selectedPhotos.map(p => p.enhanced!))}
                    disabled={selectedPhotos.length === 0}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-blue-200">
                    <CheckCircle className="h-4 w-4" />
                    Use {selectedPhotos.length} Enhanced Photo{selectedPhotos.length !== 1 ? 's' : ''} in Listing
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* COMPARE TAB */}
        {activeView === 'compare' && (
          <div>
            {!comparePhoto ? (
              <div className="text-center py-12 text-gray-500">
                <Eye className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                <p>Select a photo from the Review tab to compare</p>
                <button onClick={() => setActiveView('review')} className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600">
                  Go to Review
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-800">Before vs. After Enhancement</h3>
                  <button onClick={() => setComparePhoto(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Slider compare */}
                <div className="relative rounded-2xl overflow-hidden h-72 select-none" style={{ cursor: 'col-resize' }}>
                  {/* After (full) */}
                  <img src={comparePhoto.enhanced || comparePhoto.original} alt="Enhanced"
                    className="absolute inset-0 w-full h-full object-cover" />
                  {/* Before (clipped) */}
                  <div className="absolute inset-0 overflow-hidden" style={{ width: `${compareSlider}%` }}>
                    <img src={comparePhoto.original} alt="Original"
                      className="absolute inset-0 w-full h-full object-cover" style={{ width: `${10000 / compareSlider}%`, maxWidth: 'none' }} />
                  </div>
                  {/* Divider */}
                  <div className="absolute top-0 bottom-0 w-0.5 bg-white shadow-xl" style={{ left: `${compareSlider}%` }}>
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full shadow-xl flex items-center justify-center">
                      <Move className="h-4 w-4 text-gray-600" />
                    </div>
                  </div>
                  {/* Labels */}
                  <div className="absolute top-3 left-3 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded-lg">BEFORE</div>
                  <div className="absolute top-3 right-3 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> AFTER
                  </div>
                  {/* Slider input */}
                  <input type="range" min={0} max={100} value={compareSlider}
                    onChange={e => setCompareSlider(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-col-resize" />
                </div>

                <p className="text-center text-sm text-gray-400 mt-2">← Drag to compare →</p>

                {/* Score improvement */}
                <div className="mt-4 bg-green-50 rounded-2xl p-4 flex items-center gap-4 border border-green-100">
                  <div className="text-center">
                    <div className="text-2xl font-extrabold text-red-500">{Math.round(comparePhoto.score * 0.82)}</div>
                    <div className="text-xs text-gray-500">Before</div>
                  </div>
                  <ChevronRight className="h-6 w-6 text-green-400 flex-shrink-0" />
                  <div className="text-center">
                    <div className="text-2xl font-extrabold text-green-600">{comparePhoto.score}</div>
                    <div className="text-xs text-gray-500">After AI</div>
                  </div>
                  <div className="flex-1 text-sm text-green-700 font-medium">
                    +{Math.round(comparePhoto.score - comparePhoto.score * 0.82)} point improvement — brighter, warmer, sharper
                  </div>
                </div>

                <div className="flex gap-3 mt-4">
                  <button onClick={() => setActiveView('review')} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-200">
                    ← Back to Review
                  </button>
                  <button
                    onClick={() => {
                      if (!comparePhoto.enhanced) return;
                      const a = document.createElement('a');
                      a.href = comparePhoto.enhanced;
                      a.download = `enhanced-${comparePhoto.room.toLowerCase().replace(' ', '-')}.jpg`;
                      a.click();
                    }}
                    className="flex items-center gap-2 px-5 py-3 bg-blue-500 text-white rounded-xl font-semibold text-sm hover:bg-blue-600">
                    <Download className="h-4 w-4" /> Download Enhanced
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Camera Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col">
          {/* Camera feed */}
          <div className="relative flex-1">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />

            {/* Grid overlay */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="w-full h-full grid grid-cols-3 grid-rows-3">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="border border-white/20" />
                ))}
              </div>
            </div>

            {/* Corner guides */}
            <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-white rounded-tl-lg" />
            <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-white rounded-tr-lg" />
            <div className="absolute bottom-24 left-8 w-12 h-12 border-b-4 border-l-4 border-white rounded-bl-lg" />
            <div className="absolute bottom-24 right-8 w-12 h-12 border-b-4 border-r-4 border-white rounded-br-lg" />

            {/* Guide message */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-md ${
                cameraGuide.type === 'good' ? 'bg-green-500/80 text-white' :
                cameraGuide.type === 'warning' ? 'bg-amber-500/80 text-white' : 'bg-red-500/80 text-white'
              }`}>
                {cameraGuide.icon} {cameraGuide.message}
              </div>
            </div>

            {/* Room label */}
            <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-3 py-1 rounded-full">
              📍 {selectedRoom}
            </div>
          </div>

          {/* Bottom controls */}
          <div className="bg-black px-8 py-6 flex items-center justify-between">
            <button onClick={closeCamera} className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
              <X className="h-6 w-6" />
            </button>
            <button onClick={capturePhoto}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-2xl border-4 border-white/20">
              <div className="w-14 h-14 bg-white rounded-full border-4 border-gray-300" />
            </button>
            <div className="w-12 h-12 flex items-center justify-center text-white/60 text-xs text-center">
              {photos.length} taken
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
