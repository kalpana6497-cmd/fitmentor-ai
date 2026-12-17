import * as poseDetection from '@tensorflow-models/pose-detection';
import '@tensorflow/tfjs-backend-webgl';
import * as tf from '@tensorflow/tfjs-core';

let detector = null;

/**
 * Initialize MoveNet Pose Detector
 */
export const initPoseDetector = async () => {
  if (detector) return detector;
  try {
    await tf.ready();
    detector = await poseDetection.createDetector(
      poseDetection.SupportedModels.MoveNet,
      {
        modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING
      }
    );
    return detector;
  } catch (err) {
    console.warn('Failed to load MoveNet model via TFJS:', err);
    return null;
  }
};

/**
 * Calculate 2D joint angle at vertex point p2 (in degrees 0-180)
 */
export const calculateAngle = (p1, p2, p3) => {
  if (!p1 || !p2 || !p3) return 0;
  const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) {
    angle = 360.0 - angle;
  }
  return Math.round(angle);
};

/**
 * Extract named keypoint dictionary from MoveNet or MediaPipe pose outputs
 */
export const getKeypointMap = (keypoints) => {
  const map = {};
  if (!keypoints || !Array.isArray(keypoints)) return map;

  keypoints.forEach(kp => {
    const name = kp.name || kp.label;
    if (name) {
      map[name] = {
        x: kp.x,
        y: kp.y,
        score: kp.score !== undefined ? kp.score : (kp.visibility !== undefined ? kp.visibility : 0.9)
      };
    }
  });

  const indexNames = [
    'nose', 'left_eye', 'right_eye', 'left_ear', 'right_ear',
    'left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow',
    'left_wrist', 'right_wrist', 'left_hip', 'right_hip',
    'left_knee', 'right_knee', 'left_ankle', 'right_ankle'
  ];

  keypoints.forEach((kp, idx) => {
    if (indexNames[idx] && !map[indexNames[idx]]) {
      map[indexNames[idx]] = {
        x: kp.x,
        y: kp.y,
        score: kp.score !== undefined ? kp.score : (kp.visibility !== undefined ? kp.visibility : 0.9)
      };
    }
  });

  return map;
};

/**
 * Real-time Exercise Form Analyzer & State Machine
 */
export const analyzePoseFrame = ({ keypointMap, selectedExercise, currentState }) => {
  const CONFIDENCE_THRESHOLD = 0.35;

  if (!keypointMap || Object.keys(keypointMap).length === 0) {
    return {
      exerciseDetected: 'No person detected',
      phase: 'Waiting for person',
      repCount: currentState?.repCount || 0,
      depthPct: '--',
      formScore: '--',
      feedback: 'Position yourself in front of the camera and start the exercise.',
      state: { ...currentState, stage: 'idle' }
    };
  }

  // Keypoints needed per exercise
  const hip = keypointMap['left_hip']?.score > CONFIDENCE_THRESHOLD ? keypointMap['left_hip'] : keypointMap['right_hip'];
  const knee = keypointMap['left_knee']?.score > CONFIDENCE_THRESHOLD ? keypointMap['left_knee'] : keypointMap['right_knee'];
  const ankle = keypointMap['left_ankle']?.score > CONFIDENCE_THRESHOLD ? keypointMap['left_ankle'] : keypointMap['right_ankle'];
  const shoulder = keypointMap['left_shoulder']?.score > CONFIDENCE_THRESHOLD ? keypointMap['left_shoulder'] : keypointMap['right_shoulder'];
  const elbow = keypointMap['left_elbow']?.score > CONFIDENCE_THRESHOLD ? keypointMap['left_elbow'] : keypointMap['right_elbow'];
  const wrist = keypointMap['left_wrist']?.score > CONFIDENCE_THRESHOLD ? keypointMap['left_wrist'] : keypointMap['right_wrist'];

  // Check 1: Insufficient landmarks visible
  const currentTarget = selectedExercise?.toLowerCase() || 'squat';

  if (currentTarget.includes('squat')) {
    if (!hip || !knee || !ankle || !shoulder) {
      return {
        exerciseDetected: 'Waiting...',
        phase: 'Insufficient visibility',
        repCount: currentState?.repCount || 0,
        depthPct: '--',
        formScore: '--',
        feedback: 'Move into camera view and make sure your full body is visible.',
        state: { ...currentState, stage: 'idle' }
      };
    }
  } else if (currentTarget.includes('push') || currentTarget.includes('pushup')) {
    if (!shoulder || !elbow || !wrist || !hip) {
      return {
        exerciseDetected: 'Waiting...',
        phase: 'Insufficient visibility',
        repCount: currentState?.repCount || 0,
        depthPct: '--',
        formScore: '--',
        feedback: 'Make sure your shoulders, arms, and hips are visible in camera frame.',
        state: { ...currentState, stage: 'idle' }
      };
    }
  } else if (currentTarget.includes('deadlift')) {
    if (!shoulder || !hip || !knee || !ankle) {
      return {
        exerciseDetected: 'Waiting...',
        phase: 'Insufficient visibility',
        repCount: currentState?.repCount || 0,
        depthPct: '--',
        formScore: '--',
        feedback: 'Position yourself so your full body side profile is visible.',
        state: { ...currentState, stage: 'idle' }
      };
    }
  }

  // State tracking variables
  let { stage = 'idle', repCount = 0, minAngleReached = 180, lastRepTime = 0, standingFrames = 0 } = currentState || {};
  const now = Date.now();

  // -------------------------------------------------------------
  // 1. SQUAT ANALYZER
  // -------------------------------------------------------------
  if (currentTarget.includes('squat')) {
    const kneeAngle = calculateAngle(hip, knee, ankle); // Standing ~ 170°, Parallel ~ 90°

    const torsoDx = shoulder.x - hip.x;
    const torsoDy = hip.y - shoulder.y;
    const torsoAngleFromVertical = Math.round(Math.abs(Math.atan2(torsoDx, torsoDy) * (180 / Math.PI)));

    const rawDepthVal = Math.max(0, Math.min(100, Math.round(((170 - kneeAngle) / (170 - 90)) * 100)));

    if (kneeAngle > 158) {
      standingFrames++;
    } else {
      standingFrames = 0;
    }

    // Standing still / No movement detected
    if (standingFrames > 12 && stage === 'idle') {
      return {
        exerciseDetected: 'Waiting...',
        phase: 'Waiting for movement',
        repCount,
        depthPct: '--',
        formScore: '--',
        feedback: 'Position yourself in front of the camera and start the exercise.',
        state: { stage: 'idle', repCount, minAngleReached: 180, lastRepTime, standingFrames }
      };
    }

    let phase = 'Standing';
    let feedback = 'Good posture. Begin your squat descent.';
    let depthScore = 100;
    let kneeScore = 100;
    let torsoScore = 100;

    if (kneeAngle > 155) {
      phase = 'Standing';
      if (stage === 'ascending' && minAngleReached <= 105 && (now - lastRepTime > 1000)) {
        repCount++;
        lastRepTime = now;
        stage = 'idle';
        minAngleReached = 180;
      } else if (kneeAngle > 162) {
        stage = 'idle';
      }
    } else if (kneeAngle < 155 && kneeAngle > 105) {
      if (stage === 'idle' || stage === 'ascending') {
        stage = 'descending';
      }
      phase = stage === 'descending' ? 'Descending' : 'Ascending';
    } else if (kneeAngle <= 105) {
      stage = 'bottom';
      phase = 'Bottom';
      if (kneeAngle < minAngleReached) {
        minAngleReached = kneeAngle;
      }
    }

    if (minAngleReached > 102 && (stage === 'ascending' || stage === 'bottom')) {
      depthScore = 65;
      feedback = 'Go slightly deeper to reach parallel thighs.';
    } else if (minAngleReached <= 95) {
      depthScore = 100;
      feedback = 'Good squat depth.';
    } else {
      depthScore = 85;
      feedback = 'Maintain controlled depth.';
    }

    const kneeAnkleOffset = Math.abs(knee.x - ankle.x);
    if (kneeAnkleOffset > 45) {
      kneeScore = 70;
      feedback = 'Keep your knees aligned with your toes.';
    }

    if (torsoAngleFromVertical > 38) {
      torsoScore = 70;
      feedback = 'Keep your chest up.';
    }

    const calculatedFormScore = Math.round(0.40 * depthScore + 0.35 * kneeScore + 0.25 * torsoScore);

    return {
      exerciseDetected: 'Squat',
      phase,
      repCount,
      depthPct: `${rawDepthVal}%`,
      formScore: `${calculatedFormScore}%`,
      feedback,
      state: { stage, repCount, minAngleReached, lastRepTime, standingFrames }
    };
  }

  // -------------------------------------------------------------
  // 2. PUSH-UP ANALYZER
  // -------------------------------------------------------------
  if (currentTarget.includes('push')) {
    const elbowAngle = calculateAngle(shoulder, elbow, wrist);
    const spineAngle = calculateAngle(shoulder, hip, ankle);

    const rawDepthVal = Math.max(0, Math.min(100, Math.round(((170 - elbowAngle) / (170 - 85)) * 100)));

    if (elbowAngle > 158) {
      standingFrames++;
    } else {
      standingFrames = 0;
    }

    if (standingFrames > 12 && stage === 'idle') {
      return {
        exerciseDetected: 'Waiting...',
        phase: 'Waiting for movement',
        repCount,
        depthPct: '--',
        formScore: '--',
        feedback: 'Position yourself in front of the camera and start the exercise.',
        state: { stage: 'idle', repCount, minAngleReached: 180, lastRepTime, standingFrames }
      };
    }

    let phase = 'Top Position';
    let feedback = 'Hold a straight body line.';
    let formScore = 90;

    if (elbowAngle > 150) {
      phase = 'Top Position';
      if (stage === 'ascending' && minAngleReached <= 98 && (now - lastRepTime > 1000)) {
        repCount++;
        lastRepTime = now;
        stage = 'idle';
        minAngleReached = 180;
      }
    } else if (elbowAngle < 150 && elbowAngle > 100) {
      stage = 'descending';
      phase = 'Descending';
    } else if (elbowAngle <= 100) {
      stage = 'bottom';
      phase = 'Bottom Position';
      if (elbowAngle < minAngleReached) minAngleReached = elbowAngle;
    }

    if (spineAngle < 155) {
      formScore = 70;
      feedback = 'Keep your body straight.';
    } else if (minAngleReached > 95 && stage === 'bottom') {
      formScore = 75;
      feedback = 'Lower your chest further.';
    } else {
      formScore = 92;
      feedback = 'Keep your elbows controlled.';
    }

    return {
      exerciseDetected: 'Push-up',
      phase,
      repCount,
      depthPct: `${rawDepthVal}%`,
      formScore: `${formScore}%`,
      feedback,
      state: { stage, repCount, minAngleReached, lastRepTime, standingFrames }
    };
  }

  // -------------------------------------------------------------
  // 3. DEADLIFT ANALYZER
  // -------------------------------------------------------------
  if (currentTarget.includes('deadlift')) {
    const hipAngle = calculateAngle(shoulder, hip, knee);
    const rawDepthVal = Math.max(0, Math.min(100, Math.round(((170 - hipAngle) / (170 - 95)) * 100)));

    if (hipAngle > 160) {
      standingFrames++;
    } else {
      standingFrames = 0;
    }

    if (standingFrames > 12 && stage === 'idle') {
      return {
        exerciseDetected: 'Waiting...',
        phase: 'Waiting for movement',
        repCount,
        depthPct: '--',
        formScore: '--',
        feedback: 'Position yourself in front of the camera and start the exercise.',
        state: { stage: 'idle', repCount, minAngleReached: 180, lastRepTime, standingFrames }
      };
    }

    let phase = 'Standing Lockout';
    let feedback = 'Keep your back neutral and weight close to your body.';
    let formScore = 90;

    if (hipAngle > 155) {
      phase = 'Standing Lockout';
      if (stage === 'ascending' && minAngleReached <= 110 && (now - lastRepTime > 1000)) {
        repCount++;
        lastRepTime = now;
        stage = 'idle';
        minAngleReached = 180;
      }
    } else if (hipAngle < 155 && hipAngle > 110) {
      stage = 'descending';
      phase = 'Hinging Down';
    } else if (hipAngle <= 110) {
      stage = 'bottom';
      phase = 'Bottom Range';
      if (hipAngle < minAngleReached) minAngleReached = hipAngle;
    }

    return {
      exerciseDetected: 'Deadlift',
      phase,
      repCount,
      depthPct: `${rawDepthVal}%`,
      formScore: `${formScore}%`,
      feedback,
      state: { stage, repCount, minAngleReached, lastRepTime, standingFrames }
    };
  }

  return {
    exerciseDetected: 'Waiting...',
    phase: 'Waiting for movement',
    repCount: 0,
    depthPct: '--',
    formScore: '--',
    feedback: 'Position yourself in front of the camera and start the exercise.',
    state: currentState
  };
};
