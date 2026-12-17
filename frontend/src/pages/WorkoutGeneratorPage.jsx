import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useVoice } from '../context/VoiceContext';
import { 
  initPoseDetector, 
  getKeypointMap, 
  analyzePoseFrame 
} from '../utils/poseDetector';
import { 
  Dumbbell, 
  Sparkles, 
  Play, 
  Pause, 
  SkipForward, 
  Square, 
  CheckCircle, 
  Clock, 
  Flame, 
  Video, 
  VideoOff, 
  Trophy, 
  Activity,
  AlertTriangle
} from 'lucide-react';

export const WorkoutGeneratorPage = () => {
  const { user } = useAuth();
  const { speak } = useVoice();

  // Generator inputs
  const [goal, setGoal] = useState(user?.profile?.fitnessGoal || 'muscle_gain');
  const [level, setLevel] = useState(user?.profile?.fitnessLevel || 'beginner');
  const [equipment, setEquipment] = useState(user?.profile?.equipment || ['bodyweight']);
  const [availableTime, setAvailableTime] = useState(user?.profile?.availableTime || 45);
  const [recoveryStatus, setRecoveryStatus] = useState(85);

  const [generating, setGenerating] = useState(false);
  const [workout, setWorkout] = useState(null);

  // Active workout player execution state
  const [activeMode, setActiveMode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [completedSetsCount, setCompletedSetsCount] = useState(0);
  const [skippedSetsCount, setSkippedSetsCount] = useState(0);
  const [totalRepsDone, setTotalRepsDone] = useState(0);

  // Pose & Camera State inside Player
  const [cameraActive, setCameraActive] = useState(false);
  const [poseData, setPoseData] = useState({
    exerciseDetected: 'Waiting...',
    phase: 'Waiting for movement',
    repCount: 0,
    depthPct: '--',
    formScore: '--',
    feedback: 'Position yourself in front of the camera.'
  });

  // Timers
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerExercise, setIsTimerExercise] = useState(false);
  const [restTimer, setRestTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);

  // Summary State
  const [workoutFinished, setWorkoutFinished] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameId = useRef(null);
  const detectorRef = useRef(null);
  const stateRef = useRef({ stage: 'idle', repCount: 0, minAngleReached: 180, lastRepTime: 0, standingFrames: 0 });

  // Rest Timer Countdown Effect
  useEffect(() => {
    let timer;
    if (isResting && restTimer > 0 && !isPaused) {
      timer = setInterval(() => {
        setRestTimer(prev => {
          if (prev === 10) speak('10 seconds remaining.');
          if (prev <= 1) {
            setIsResting(false);
            speak('Rest completed! Get ready for your next set.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isResting, restTimer, isPaused]);

  // Exercise Hold Timer Effect (for Plank/Hold exercises)
  useEffect(() => {
    let timer;
    if (activeMode && isTimerExercise && !isResting && !isPaused && timerSeconds > 0) {
      timer = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            handleSetCompletedAuto();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [activeMode, isTimerExercise, isResting, isPaused, timerSeconds]);

  // Monitor live rep count for rep-based exercises
  useEffect(() => {
    if (activeMode && !isTimerExercise && !isResting && workout?.exercises?.[currentExerciseIdx]) {
      const targetReps = parseInt(workout.exercises[currentExerciseIdx].reps) || 10;
      if (poseData.repCount >= targetReps && poseData.repCount > 0) {
        handleSetCompletedAuto();
      }
    }
  }, [poseData.repCount]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await axios.post('/api/workouts/generate', {
        goal,
        level,
        equipment,
        availableTime,
        recoveryStatus
      });
      if (res.data.success) {
        setWorkout(res.data.workout);
        speak(`Workout generated! ${res.data.workout.title}`);
      }
    } catch (err) {
      console.error('Workout generation failed:', err);
    } finally {
      setGenerating(false);
    }
  };

  const startWorkoutSession = async () => {
    if (!workout || !workout.exercises?.length) return;
    setActiveMode(true);
    setCurrentExerciseIdx(0);
    setCurrentSet(1);
    setCompletedSetsCount(0);
    setSkippedSetsCount(0);
    setTotalRepsDone(0);
    setIsResting(false);
    setIsPaused(false);
    setWorkoutFinished(false);
    setSessionStartTime(Date.now());

    prepareExercise(0, 1);
    await startPlayerCamera();
  };

  const prepareExercise = (exIdx, setNum) => {
    const ex = workout.exercises[exIdx];
    const isHoldTimer = ex.name.toLowerCase().includes('plank') || ex.name.toLowerCase().includes('hold');
    setIsTimerExercise(isHoldTimer);

    stateRef.current = { stage: 'idle', repCount: 0, minAngleReached: 180, lastRepTime: 0, standingFrames: 0 };
    setPoseData({
      exerciseDetected: 'Waiting...',
      phase: 'Waiting for movement',
      repCount: 0,
      depthPct: '--',
      formScore: '--',
      feedback: 'Position yourself in front of the camera.'
    });

    if (isHoldTimer) {
      const duration = parseInt(ex.reps) || 30;
      setTimerSeconds(duration);
      speak(`Exercise ${exIdx + 1}: ${ex.name}. Hold for ${duration} seconds.`);
    } else {
      speak(`Exercise ${exIdx + 1}: ${ex.name}. Set ${setNum} of ${ex.sets}. Target: ${ex.reps} reps.`);
    }
  };

  const startPlayerCamera = async () => {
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
          requestAnimationFrame(processPlayerPoseFrame);
        };
      }
    } catch (err) {
      console.warn('Player camera notice:', err);
      setCameraActive(false);
    }
  };

  const processPlayerPoseFrame = async () => {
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

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    let keypointMap = {};
    if (detectorRef.current) {
      try {
        const poses = await detectorRef.current.estimatePoses(video);
        if (poses && poses.length > 0) {
          keypointMap = getKeypointMap(poses[0].keypoints);
          drawPlayerSkeleton(ctx, poses[0].keypoints);
        }
      } catch (err) {
        console.warn('Pose estimation frame error:', err);
      }
    }

    const currentExName = workout?.exercises?.[currentExerciseIdx]?.name || 'squat';
    const result = analyzePoseFrame({
      keypointMap,
      selectedExercise: currentExName,
      currentState: stateRef.current
    });

    stateRef.current = result.state;
    setPoseData({
      exerciseDetected: result.exerciseDetected,
      phase: result.phase,
      repCount: result.repCount,
      depthPct: result.depthPct,
      formScore: result.formScore,
      feedback: result.feedback
    });

    animFrameId.current = requestAnimationFrame(processPlayerPoseFrame);
  };

  const drawPlayerSkeleton = (ctx, keypoints) => {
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
  };

  // Called automatically when actual target reps or hold timer completes!
  const handleSetCompletedAuto = () => {
    const ex = workout.exercises[currentExerciseIdx];
    setCompletedSetsCount(prev => prev + 1);
    setTotalRepsDone(prev => prev + (poseData.repCount || 10));

    speak(`Set ${currentSet} complete! Excellent work.`);

    if (currentSet < ex.sets) {
      const nextSetNum = currentSet + 1;
      setCurrentSet(nextSetNum);
      setRestTimer(ex.restSeconds || 45);
      setIsResting(true);
      prepareExercise(currentExerciseIdx, nextSetNum);
    } else {
      if (currentExerciseIdx < workout.exercises.length - 1) {
        const nextIdx = currentExerciseIdx + 1;
        setCurrentExerciseIdx(nextIdx);
        setCurrentSet(1);
        setRestTimer(workout.exercises[nextIdx].restSeconds || 45);
        setIsResting(true);
        prepareExercise(nextIdx, 1);
      } else {
        finishWorkoutSession();
      }
    }
  };

  // Skip Exercise Option
  const handleSkipExercise = () => {
    setSkippedSetsCount(prev => prev + 1);
    speak('Exercise skipped.');

    if (currentExerciseIdx < workout.exercises.length - 1) {
      const nextIdx = currentExerciseIdx + 1;
      setCurrentExerciseIdx(nextIdx);
      setCurrentSet(1);
      prepareExercise(nextIdx, 1);
    } else {
      finishWorkoutSession();
    }
  };

  // Finish Workout Session & Save to DB
  const finishWorkoutSession = async () => {
    stopPlayerCamera();
    setActiveMode(false);
    setWorkoutFinished(true);

    speak('Workout session complete! Outstanding dedication champion.');

    const durationMins = Math.max(1, Math.round((Date.now() - (sessionStartTime || Date.now())) / 60000));
    try {
      await axios.post('/api/workouts/history', {
        title: workout.title,
        goal: workout.goal,
        level: workout.level,
        durationMins,
        caloriesBurned: workout.caloriesBurned || 200,
        formScore: 90,
        exercises: workout.exercises,
        isCompleted: true
      });
    } catch (err) {
      console.error('Save workout log error:', err);
    }
  };

  const stopPlayerCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    if (animFrameId.current) {
      cancelAnimationFrame(animFrameId.current);
    }
    setCameraActive(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Dumbbell className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white">AI Workout Generator & Player</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Real camera pose tracking requiring actual repetitions to complete sets.
            </p>
          </div>
        </div>
      </div>

      {!activeMode && !workoutFinished ? (
        /* Generator Form & Routine Preview */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="glass-card p-6 rounded-3xl space-y-6">
            <h3 className="text-base font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Workout Parameters</span>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Fitness Goal</label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full glass-input px-4 py-2.5 rounded-xl text-xs bg-slate-900"
                >
                  <option value="muscle_gain">Muscle Gain</option>
                  <option value="weight_loss">Weight Loss</option>
                  <option value="general_fitness">General Fitness</option>
                  <option value="strength">Strength</option>
                  <option value="endurance">Endurance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Fitness Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full glass-input px-4 py-2.5 rounded-xl text-xs bg-slate-900"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Time Available (Minutes)</label>
                <input
                  type="number"
                  step="5"
                  value={availableTime}
                  onChange={(e) => setAvailableTime(Number(e.target.value))}
                  className="w-full glass-input px-4 py-2.5 rounded-xl text-xs"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="w-full py-3.5 rounded-xl font-bold text-slate-950 gradient-btn shadow-lg shadow-purple-500/20 flex items-center justify-center space-x-2 text-xs"
              >
                <Sparkles className="w-4 h-4" />
                <span>{generating ? 'Generating Custom AI Routine...' : 'Generate Workout Routine'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 glass-card p-6 sm:p-8 rounded-3xl space-y-6">
            {workout ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white font-heading">{workout.title}</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      {workout.durationMins} Mins • ~{workout.caloriesBurned} Calories • {workout.level?.toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={startWorkoutSession}
                    className="px-6 py-3 rounded-2xl bg-emerald-500 text-slate-950 font-bold text-sm flex items-center space-x-2 shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all"
                  >
                    <Play className="w-4 h-4 fill-slate-950" />
                    <span>Start Session</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {workout.exercises.map((ex, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-sm">{idx + 1}. {ex.name}</span>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">
                          {ex.sets} Sets × {ex.reps}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{ex.instructions}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="py-16 text-center space-y-4 text-slate-400">
                <Dumbbell className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-sm">Click "Generate Workout Routine" to customize your exercise session.</p>
              </div>
            )}
          </div>
        </div>
      ) : activeMode ? (
        /* Real Active Workout Player Screen */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Camera Feed & Skeleton */}
          <div className="lg:col-span-2 glass-card p-4 rounded-3xl relative overflow-hidden flex flex-col items-center justify-center min-h-[380px]">
            <video ref={videoRef} playsInline muted className="hidden" />
            <canvas ref={canvasRef} className={`w-full max-w-lg rounded-2xl ${cameraActive ? 'block' : 'hidden'}`} />

            {!cameraActive && (
              <div className="text-center p-8 space-y-3 text-slate-400">
                <Video className="w-10 h-10 mx-auto text-slate-600" />
                <p className="text-xs">Camera initializing. Perform your exercise in camera view.</p>
              </div>
            )}

            {/* Controls Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 w-full">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 text-xs font-bold flex items-center space-x-1.5"
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                <span>{isPaused ? 'Resume Session' : 'Pause Session'}</span>
              </button>

              <button
                onClick={handleSkipExercise}
                className="px-4 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold flex items-center space-x-1.5"
              >
                <SkipForward className="w-4 h-4" />
                <span>Skip Exercise</span>
              </button>

              <button
                onClick={finishWorkoutSession}
                className="px-4 py-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold flex items-center space-x-1.5"
              >
                <Square className="w-4 h-4" />
                <span>End Workout</span>
              </button>
            </div>
          </div>

          {/* Right: Real Rep Counter & Guidance Panel */}
          <div className="space-y-6">
            {/* Current Exercise Header */}
            <div className="glass-card p-6 rounded-3xl space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Exercise {currentExerciseIdx + 1} of {workout.exercises.length}</span>
                <span className="font-bold text-purple-400 uppercase">Set {currentSet} of {workout.exercises[currentExerciseIdx]?.sets}</span>
              </div>
              <h2 className="text-2xl font-bold font-heading text-white">{workout.exercises[currentExerciseIdx]?.name}</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{workout.exercises[currentExerciseIdx]?.instructions}</p>
            </div>

            {/* Rep Counter / Timer Box */}
            <div className="glass-card p-6 rounded-3xl text-center space-y-2">
              {isTimerExercise ? (
                <>
                  <span className="text-xs font-semibold text-slate-400 uppercase">Hold Timer</span>
                  <div className="text-5xl font-extrabold font-heading text-cyan-400">{timerSeconds}s</div>
                </>
              ) : (
                <>
                  <span className="text-xs font-semibold text-slate-400 uppercase">Valid Reps Detected</span>
                  <div className="text-5xl font-extrabold font-heading text-emerald-400">
                    {poseData.repCount} <span className="text-2xl text-slate-400 font-normal">/ {parseInt(workout.exercises[currentExerciseIdx]?.reps) || 10}</span>
                  </div>
                </>
              )}
            </div>

            {/* Rest Timer Overlay */}
            {isResting && (
              <div className="p-6 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-center space-y-2 animate-pulse">
                <div className="text-xs font-bold uppercase">Rest Interval</div>
                <div className="text-4xl font-extrabold font-heading">{restTimer}s</div>
                <button onClick={() => setIsResting(false)} className="text-xs underline font-bold text-slate-300">
                  Skip Rest
                </button>
              </div>
            )}

            {/* Form Guidance */}
            <div className="glass-card p-6 rounded-3xl space-y-2 border-l-4 border-l-purple-400">
              <div className="text-xs font-bold text-purple-300 uppercase">Live Form Guidance</div>
              <p className="text-sm font-semibold text-slate-100">{poseData.feedback}</p>
            </div>
          </div>
        </div>
      ) : (
        /* Workout Summary Screen */
        <div className="glass-card p-8 rounded-3xl max-w-2xl mx-auto text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
            <Trophy className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold font-heading text-white">Workout Complete!</h2>
          <p className="text-sm text-slate-300">
            Your workout performance has been saved to your MongoDB profile history.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-xs text-slate-400">Sets Done</div>
              <div className="text-xl font-bold text-white font-heading">{completedSetsCount}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-xs text-slate-400">Sets Skipped</div>
              <div className="text-xl font-bold text-amber-400 font-heading">{skippedSetsCount}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-xs text-slate-400">Total Reps</div>
              <div className="text-xl font-bold text-emerald-400 font-heading">{totalRepsDone}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-xs text-slate-400">Calories Burned</div>
              <div className="text-xl font-bold text-purple-400 font-heading">~{workout?.caloriesBurned || 200} kcal</div>
            </div>
          </div>

          <button
            onClick={() => setWorkoutFinished(false)}
            className="px-6 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-sm"
          >
            Back to Workout Generator
          </button>
        </div>
      )}
    </div>
  );
};
