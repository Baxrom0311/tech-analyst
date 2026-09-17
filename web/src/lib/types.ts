export type SessionStatus = 'SCHEDULED' | 'ACTIVE_IN_PROGRESS' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';
export type ClassroomMode = 'STEALTH_COPILOT' | 'OPEN_CLASSROOM';
export type VocalToneType = 'ENGAGING_ENERGETIC' | 'NEUTRAL_INFORMATIVE' | 'MONOTONOUS' | 'HARSH_AGGRESSIVE' | 'RUSHED';
export type InteractionStyle = 'SUPPORTIVE' | 'COLLABORATIVE' | 'AUTHORITATIVE' | 'DISMISSIVE';
export type GazeFocusArea = 'STUDENTS_CENTER' | 'STUDENTS_SIDES' | 'BLACKBOARD' | 'SLIDES_PROJECTOR' | 'DESK_NOTES' | 'OUTSIDE_WINDOW';
export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
export type DatasetType = 'STT_WHISPER' | 'AUDIO_TONE' | 'VISION_EMOTION' | 'DRIFT_TEXT';

export interface LessonTranscript {
  id: string;
  sessionId: string;
  timestampMs: number | string;
  speaker: string;
  text: string;
  isQuestion: boolean;
}

export interface TopicDriftEvent {
  id: string;
  sessionId: string;
  timestampMs: number | string;
  relevanceScore: number;
  isOffTopic: boolean;
  currentSegment: string;
  expectedTopic: string;
  driftReason?: string;
}

export interface VocalToneMetric {
  id: string;
  sessionId: string;
  timestampMs: number | string;
  wordsPerMinute: number;
  toneType: VocalToneType;
  interactionStyle: InteractionStyle;
  pitchVariation: number;
  ethicsCompliance: number;
}

export interface AudienceEmotionMetric {
  id: string;
  sessionId: string;
  timestampMs: number | string;
  frameSampleUrl?: string;
  focusedPercent: number;
  boredPercent: number;
  confusedPercent: number;
  positivePercent: number;
  overallEngagement: number;
}

export interface TeacherGazeEvent {
  id: string;
  sessionId: string;
  timestampMs: number | string;
  focusArea: GazeFocusArea;
  durationMs: number;
}

export interface RealtimeHUDAlert {
  id: string;
  sessionId: string;
  timestampMs: number | string;
  severity: AlertSeverity;
  alertText: string;
  reason: string;
  isAcknowledged: boolean;
}

export interface LessonAnalysis {
  id: string;
  sessionId: string;
  topicAdherenceScore: number;
  pedagogicalToneScore: number;
  averageEngagement: number;
  eyeContactScore: number;
  summaryUzbek: string;
  strengths: string[];
  improvementAreas: string[];
  actionableAdvice: string[];
  createdAt?: string;
}

export interface LessonPlanStep {
  index: number;
  title: string;
  minutes: number;
  keywords: string[];
}

export interface LessonPlan {
  steps: LessonPlanStep[];
}

export interface StudentContext {
  id: string;
  name: string;
  photoUrl?: string;
  gpa: number;
  weakTopics: string[];
  suggestedQuestion: string;
  lastInteraction?: string;
  sector: 'FRONT_LEFT' | 'FRONT_CENTER' | 'FRONT_RIGHT' | 'BACK_LEFT' | 'BACK_CENTER' | 'BACK_RIGHT';
}

export interface SpatialSectorData {
  sectorId: string;
  nameUz: string;
  row: 'Old qator' | 'Orqa qator';
  col: 'Chap qanot' | 'Markaz' | 'O‘ng qanot';
  studentCount: number;
  engagementScore: number; // 0-100
  focusedScore: number;    // 0-100
  boredScore: number;      // 0-100
  teacherGazePercent: number; // nigoh ulushi
  status: 'optimal' | 'attention_needed' | 'critical';
}

export interface DatasetItem {
  id: string;
  sessionId: string;
  datasetType: DatasetType;
  mediaUrl: string;
  annotation: Record<string, any>;
  isVerified: boolean;
  createdAt: string;
}

export interface PresentationSlide {
  slideNumber: number;
  title: string;
  thumbnailUrl?: string;
  content: string;
  keywords: string[];
  notesForHUD: string;
  formulas: string[];
  estimatedMinutes: number;
}

export interface LessonSession {
  id: string;
  professorId: string;
  glassDeviceId?: string | null;
  courseName: string;
  groupName: string;
  topicTitle: string;
  classroomMode: ClassroomMode;
  scheduledStart?: string | null;
  actualStart: string;
  actualEnd?: string | null;
  status: SessionStatus;
  lessonPlan?: LessonPlan;
  transcripts?: LessonTranscript[];
  driftEvents?: TopicDriftEvent[];
  toneMetrics?: VocalToneMetric[];
  emotions?: AudienceEmotionMetric[];
  gazeEvents?: TeacherGazeEvent[];
  analysis?: LessonAnalysis | null;
  alerts?: RealtimeHUDAlert[];
  datasetItems?: DatasetItem[];
}
