import React, { useState, useRef, useEffect } from 'react';
import { useVoice } from '../context/VoiceContext';
import { 
  initPoseDetector, 
  getKeypointMap, 
  analyzePoseFrame 
} from '../utils/poseDetector';
import { 
  Camera, 
  Video, 
  VideoOff, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  ShieldAlert
} from 'lucide-react';

export const ExerciseFormPage = () => {
  const { speak } = useVoice();
  const [selectedExercise, setSelectedExercise] = useState('squat');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  // Initial Real Pose Analysis State
  const [exerciseDetected, setExerciseDetected] = useState('Waiting...');
  const [currentPhase, setCurrentPhase] = useState('Waiting for movement');
  const [repCount, setRepCount] = useState(0);
  const [formScore, setFormScore] = useState('--');
  const [depthPct, setDepthPct] = useState('--');
  const [feedback, setFeedback] = useState('Position yourself in front of the camera and start the exercise.');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameId = useRef(null);
  const detectorRef = useRef(null);
  const stateRef = useRef({ stage: 'idle', repCount: 0, minAngleReached: 180, lastRepTime: 0, standingFrames: 0 });

  useEffect(() => {
    if (selectedExercise === 'squat') {
      speak('Squat analysis selected. Position your camera to capture hips, knees, and feet.');
    } else if (selectedExercise === 'pushup') {
      speak('Push-up analysis selected. Position your camera to capture full side profile.');
    } else {
      speak('Deadlift form check selected. Keep neutral spine throughout movement.');
    }
    resetMetrics();
  }, [selectedExercise]);

  const resetMetrics = () => {
    setRepCount(0);
    setFormScore('--');
    setDepthPct('--');
    setExerciseDetected('Waiting...');
    setCurrentPhase('Waiting for movement');
    setFeedback('Position yourself in front of the camera and start the exercise.');
    stateRef.current = { stage: 'idle', repCount: 0, minAngleReached: 180, lastRepTime: 0, standingFrames: 0 };
  };

  const startCamera = async () => {
    setCameraError('');
    resetMetrics();

    try {
      const detector = await initPoseDetector();
      detectorRef.current = detector;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          setCameraActive(true);
          speak('Camera initialized. Position yourself in frame.');
          requestAnimationFrame(processRealPoseFrame);
        };
      }
    } catch (err) {
      console.error('Camera access error:', err);
      setCameraError('Camera access denied or unreadable. Please allow camera permissions in your browser settings.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    if (animFrameId.current) {
      cancelAnimationFrame(animFrameId.current);
    }
    setCameraActive(false);
    resetMetrics();
  };

  // Real Computer Vision Frame Analyzer
  const processRealPoseFrame = async () => {
    if (!videoRef.current || !canvasRef.current || videoRef.current.paused || videoRef.current.ended) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (video.videoWidth && canvas.width !== video.videoWidth) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    // Draw raw webcam video onto canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    let keypointMap = {};

    if (detectorRef.current) {
      try {
        const poses = await detectorRef.current.estimatePoses(video);
        if (poses && poses.length > 0) {
          keypointMap = getKeypointMap(poses[0].keypoints);
          drawRealSkeleton(ctx, poses[0].keypoints);
        }
      } catch (poseErr) {
        console.warn('Pose estimation frame error:', poseErr);
      }
    }

    // Process actual keypoint geometry
    const result = analyzePoseFrame({
      keypointMap,
      selectedExercise,
      currentState: stateRef.current
    });

    stateRef.current = result.state;

    setExerciseDetected(result.exerciseDetected);
    setCurrentPhase(result.phase);
    setRepCount(result.repCount);
    setDepthPct(result.depthPct);
    setFormScore(result.formScore);
    setFeedback(result.feedback);

    animFrameId.current = requestAnimationFrame(processRealPoseFrame);
  };

  // Draw real skeleton keypoints on Canvas
  const drawRealSkeleton = (ctx, keypoints) => {
    const minConfidence = 0.35;
    const connections = [
      ['left_shoulder', 'right_shoulder'],
      ['left_shoulder', 'left_elbow'],
      ['left_elbow', 'left_wrist'],
      ['right_shoulder', 'right_elbow'],
      ['right_elbow', 'right_wrist'],
      ['left_shoulder', 'left_hip'],
      ['right_shoulder', 'right_hip'],
      ['left_hip', 'right_hip'],
      ['left_hip', 'left_knee'],
      ['left_knee', 'left_ankle'],
      ['right_hip', 'right_knee'],
      ['right_knee', 'right_ankle']
    ];

    const kpMap = {};
    keypoints.forEach(kp => {
      if (kp.score > minConfidence || kp.visibility > minConfidence) {
        kpMap[kp.name || kp.label] = kp;
      }
    });

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    connections.forEach(([p1Name, p2Name]) => {
      const p1 = kpMap[p1Name];
      const p2 = kpMap[p2Name];
      if (p1 && p2) {
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    });

    keypoints.forEach(kp => {
      if (kp.score > minConfidence || kp.visibility > minConfidence) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(kp.x, kp.y, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Camera className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">AI Exercise Form Correction</h1>
              <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                REAL POSE ESTIMATION
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Computer vision tracking joint angles, movement depth & valid repetitions in real-time.
            </p>
          </div>
        </div>

        {/* Camera Start / Stop Button */}
        <button
          onClick={cameraActive ? stopCamera : startCamera}
          className={`px-6 py-3.5 rounded-2xl font-bold text-sm flex items-center space-x-2 transition-all shadow-xl ${
            cameraActive 
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30'
              : 'bg-emerald-500 text-slate-950 gradient-btn shadow-emerald-500/20'
          }`}
        >
          {cameraActive ? (
            <>
              <VideoOff className="w-5 h-5" />
              <span>Stop Camera</span>
            </>
          ) : (
            <>
              <Video className="w-5 h-5" />
              <span>Start Camera Form Analysis</span>
            </>
          )}
        </button>
      </div>

      {cameraError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{cameraError}</span>
        </div>
      )}

      {/* Exercise Selection Tabs */}
      <div className="flex flex-wrap gap-4">
        {[
          { id: 'squat', name: 'Barbell / Bodyweight Squat', target: 'Deep parallel hip movement' },
          { id: 'pushup', name: 'Standard Push-ups', target: 'Straight plank & elbow angle' },
          { id: 'deadlift', name: 'Romanian / Conventional Deadlift', target: 'Neutral spine position' }
        ].map(ex => (
          <button
            key={ex.id}
            onClick={() => {
              setSelectedExercise(ex.id);
              if (cameraActive) resetMetrics();
            }}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all border ${
              selectedExercise === ex.id
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/50 shadow-lg shadow-purple-500/10'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            <div>{ex.name}</div>
            <div className="text-[10px] font-normal text-slate-400 mt-0.5">{ex.target}</div>
          </button>
        ))}
      </div>

      {/* Camera Viewport & Live Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Real-time Camera Feed with Canvas Skeleton Overlay */}
        <div className="lg:col-span-2 glass-card p-4 rounded-3xl relative overflow-hidden flex flex-col items-center justify-center min-h-[400px]">
          <video
            ref={videoRef}
            playsInline
            muted
            className="hidden"
          />
          <canvas
            ref={canvasRef}
            className={`w-full max-w-lg rounded-2xl ${cameraActive ? 'block' : 'hidden'}`}
          />

          {!cameraActive && (
            <div className="text-center p-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-slate-400">
                <Video className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Camera Offline</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                  Click "Start Camera Form Analysis" above to enable your camera. Standing still will display 0 reps and no fake form score.
                </p>
              </div>
            </div>
          )}

          {cameraActive && (
            <div className="absolute top-6 left-6 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>LIVE POSE CHECKING</span>
            </div>
          )}
        </div>

        {/* Right: Live Dynamic Metrics Panel */}
        <div className="space-y-6">
          {/* Exercise Detected & Phase Badge */}
          <div className="glass-card p-6 rounded-3xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Exercise Detected</span>
              <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                exerciseDetected === 'Waiting...' || exerciseDetected === 'No person detected'
                  ? 'bg-slate-800 text-slate-400 border border-slate-700' 
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                {exerciseDetected}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs border-t border-slate-800/80 pt-3">
              <span className="text-slate-400 font-semibold uppercase">Current Phase</span>
              <span className="font-bold text-purple-300">{currentPhase}</span>
            </div>
          </div>

          {/* Rep Counter Box */}
          <div className="glass-card p-6 rounded-3xl text-center space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">REPETITION COUNT</span>
            <div className="text-5xl font-extrabold font-heading text-emerald-400">{repCount}</div>
            <p className="text-[11px] text-slate-400">Counts only on complete valid movements</p>
          </div>

          {/* Form Accuracy Score Box */}
          <div className="glass-card p-6 rounded-3xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Form Accuracy Score</span>
              <span className="text-xl font-extrabold text-purple-400 font-heading">{formScore}</span>
            </div>
            {formScore !== '--' && (
              <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-500 to-emerald-400 h-full rounded-full transition-all duration-300"
                  style={{ width: formScore }}
                />
              </div>
            )}
          </div>

          {/* Dynamic Movement Depth Meter */}
          <div className="glass-card p-6 rounded-3xl space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-400 uppercase">Movement Depth</span>
              <span className="font-bold text-cyan-400">{depthPct}</span>
            </div>
            {depthPct !== '--' && (
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-400 h-full rounded-full transition-all duration-150"
                  style={{ width: depthPct }}
                />
              </div>
            )}
          </div>

          {/* Real-time Dynamic Feedback Box */}
          <div className="glass-card p-6 rounded-3xl border-l-4 border-l-purple-400 space-y-2">
            <div className="flex items-center space-x-2 text-xs font-bold text-purple-300 uppercase">
              <Sparkles className="w-4 h-4" />
              <span>Real-Time Pose Guidance</span>
            </div>
            <p className="text-sm font-semibold text-slate-100 leading-relaxed">{feedback}</p>
          </div>

          {/* Medical Disclaimer */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center space-x-1.5 text-slate-300 font-bold">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>General Fitness Guidance Only</span>
            </div>
            <p>FitMentor AI provides educational posture feedback. It is not intended for medical or injury diagnosis.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
