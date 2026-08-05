/**
 * Lightweight API client for MSCE Learn backend.
 * All requests are proxied through Vite → Express on port 3001.
 */

const BASE = import.meta.env.VITE_API_URL || "";

/* -----------------------------------------
   Types
----------------------------------------- */
export interface NotifPrefs {
  newLessons: boolean;
  quizReminders: boolean;
  aiUpdates: boolean;
  weeklyReport: boolean;
  announcements: boolean;
}

export const DEFAULT_NOTIF_PREFS: NotifPrefs = {
  newLessons: true,
  quizReminders: true,
  aiUpdates: false,
  weeklyReport: true,
  announcements: false,
};

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: "student" | "admin";
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  school: string;
  grade: string;
  language: string;
  enrolled_level: string | null;
  avatar_url: string | null;
  notification_prefs: NotifPrefs | null;
}

export interface AuthResponse {
  token: string;
  user: ApiUser;
}

/* -----------------------------------------
   Token helpers (localStorage)
   localStorage is shared across tabs — required so opening an experiment
   in a new tab doesn't drop the session.
----------------------------------------- */
const TOKEN_KEY = "msce_token";

// Migrate any legacy sessionStorage token over to localStorage then clear it
if (
  typeof sessionStorage !== "undefined" &&
  sessionStorage.getItem(TOKEN_KEY)
) {
  const legacy = sessionStorage.getItem(TOKEN_KEY)!;
  localStorage.setItem(TOKEN_KEY, legacy);
  sessionStorage.removeItem(TOKEN_KEY);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}
export function isLoggedIn(): boolean {
  return !!getToken();
}

/* -----------------------------------------
   Core fetch wrapper
----------------------------------------- */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };
  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  const text = await res.text();
  if (!text) {
    throw new Error(
      `Server returned ${res.status} ${res.statusText}. No response body was received.`,
    );
  }

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid server response: ${text}`);
  }

  if (typeof json !== "object" || json === null || !("success" in json)) {
    throw new Error(`Unexpected server response shape: ${text}`);
  }

  const payload = json as { success: boolean; message?: string; data?: T };
  if (!payload.success) {
    throw new Error(
      payload.message || `Request failed with status ${res.status}.`,
    );
  }

  return payload.data as T;
}

/* -----------------------------------------
   Auth endpoints
----------------------------------------- */
export async function register(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const data = await request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setToken(data.token);
  return data;
}

export async function login(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const data = await request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setToken(data.token);
  return data;
}

export async function logout(): Promise<void> {
  try {
    await request("/auth/logout", { method: "POST" });
  } finally {
    clearToken();
  }
}

/* -----------------------------------------
   User endpoints
----------------------------------------- */
export async function getMe(): Promise<ApiUser> {
  const data = await request<{ user: ApiUser }>("/users/me");
  return data.user;
}

export async function updateMyProfile(payload: {
  name: string;
  email?: string;
  school?: string;
  grade?: string;
  language?: string;
}): Promise<ApiUser> {
  const data = await request<{ user: ApiUser }>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function uploadAvatar(imageData: string): Promise<ApiUser> {
  const data = await request<{ user: ApiUser }>("/users/me/avatar", {
    method: "POST",
    body: JSON.stringify({ imageData }),
  });
  return data.user;
}

export async function checkStudentAvailability(
  email: string,
): Promise<{ exists: boolean; available: boolean; name?: string }> {
  return request<{ exists: boolean; available: boolean; name?: string }>(
    `/users/check-availability?email=${encodeURIComponent(email)}`,
  );
}

/* -----------------------------------------
   Domain types
----------------------------------------- */
export interface Level {
  id: string;
  name: string;
  created_at: string;
}

export interface ApiCourse {
  id: string;
  title: string;
  description: string | null;
  level_id: string;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  level_name?: string;
  lesson_count?: number;
}

export interface ApiLesson {
  id: string;
  title: string;
  description: string | null;
  course_id: string;
  lesson_order: number;
  created_at: string;
  course_title?: string;
  level_name?: string;
}

export interface LessonContentItem {
  id: string;
  lesson_id: string;
  type: "video" | "reading" | "audio";
  content_url: string | null;
  text_content: string | null;
  created_at: string;
}

export interface LessonContentMap {
  video: LessonContentItem | null;
  reading: LessonContentItem | null;
  audio: LessonContentItem | null;
}

export interface LessonDetail {
  lesson: ApiLesson;
  content: LessonContentMap;
}

export interface LessonContext {
  lessonId: string;
  title: string;
  description: string | null;
  summary: string | null;
  textContent: string | null;
  metadata: {
    lessonOrder: number;
    courseId: string;
    courseTitle: string;
    levelId: string;
    levelName: string;
    hasVideo: boolean;
    hasReading: boolean;
    hasAudio: boolean;
  };
}

export interface TutorChatMessage {
  role: "user" | "assistant";
  text: string;
}

export interface TutorChatResponse {
  reply: string;
  followUpQuestion: string | null;
  replyText: string;
  teachingPhase: string;
  studentState: {
    understanding: string;
    confidence: string;
    pace: string;
  };
  suggestedReplies: string[];
}

export interface ProgressRecord {
  id: string;
  user_id: string;
  course_id: string;
  current_lesson_id: string | null;
  completed_lessons: string[];
  last_updated: string;
}

export interface ProgressResponse {
  progress: ProgressRecord;
  currentLesson: ApiLesson | null;
  nextLesson: ApiLesson | null;
  completedLessons: string[];
  courseComplete: boolean;
  totalLessons: number;
  stats: {
    totalAttempts: number;
    passedAttempts: number;
    highestScore: number;
    avgScore: number;
  };
}

export interface AttemptResult {
  attempt: { id: string; score: number; passed: boolean; completed_at: string };
  passed: boolean;
  score: number;
  passThreshold: number;
  alreadyCompleted: boolean;
  progress: ProgressRecord;
  nextLesson: ApiLesson | null;
  message: string;
}

export interface NextLessonResult {
  unlocked: boolean;
  nextLesson: ApiLesson | null;
  message: string;
}

/* -----------------------------------------
   Levels
----------------------------------------- */
export async function getLevels(): Promise<Level[]> {
  const data = await request<{ levels: Level[] }>("/levels");
  return data.levels;
}

export async function enrollInLevel(levelId: string): Promise<void> {
  await request(`/levels/${levelId}/enroll`, { method: "POST" });
}

/* -----------------------------------------
   Courses (subjects)
----------------------------------------- */
export async function getCourses(levelId?: string): Promise<ApiCourse[]> {
  const qs = levelId ? `?levelId=${levelId}` : "";
  const data = await request<{ courses: ApiCourse[] }>(`/courses${qs}`);
  return data.courses;
}

export async function getAllCourses(levelId?: string): Promise<ApiCourse[]> {
  const qs = levelId ? `?levelId=${levelId}` : "";
  const data = await request<{ courses: ApiCourse[] }>(`/courses${qs}`);
  return data.courses;
}

export async function getCourseById(id: string): Promise<ApiCourse> {
  const data = await request<{ course: ApiCourse }>(`/courses/${id}`);
  return data.course;
}

export async function getMyCourses(): Promise<ApiCourse[]> {
  const data = await request<{ courses: ApiCourse[] }>("/users/me/courses");
  return data.courses;
}

export async function getMyLevel(): Promise<Level | null> {
  const data = await request<{ level: Level | null }>("/users/me/level");
  return data.level;
}

export async function selectCourse(
  courseId: string,
): Promise<{ selected: boolean }> {
  return request<{ selected: boolean }>(`/courses/${courseId}/select`, {
    method: "POST",
  });
}
export async function ensureCourseSelection(
  courseId: string,
  selected: boolean,
): Promise<{ selected: boolean }> {
  return request<{ selected: boolean }>(`/courses/${courseId}/select`, {
    method: "POST",
    body: JSON.stringify({ selected }),
  });
}

export interface UserPayment {
  id: string;
  user_id: string;
  amount: number;
  status: "pending" | "verified" | "failed";
  plan: "free" | "monthly" | "term";
  created_at: string;
}

export async function initiatePayment(
  plan: string,
): Promise<UserPayment> {
  const data = await request<{ payment: UserPayment }>("/payments/initiate", {
    method: "POST",
    body: JSON.stringify({ plan }),
  });
  return data.payment;
}

export async function verifyUserPayment(tx_ref: string): Promise<{ verified: boolean }> {
  return request<{ verified: boolean }>("/payments/verify", {
    method: "POST",
    body: JSON.stringify({ tx_ref }),
  });
}

export async function getMyPayments(): Promise<UserPayment[]> {
  const data = await request<{ payments: UserPayment[] }>("/payments/me");
  return data.payments;
}

/* -----------------------------------------
   Lessons
----------------------------------------- */
export async function getLessonsByCourse(
  courseId: string,
): Promise<ApiLesson[]> {
  const data = await request<{ lessons: ApiLesson[] }>(
    `/courses/${courseId}/lessons`,
  );
  return data.lessons;
}

export async function getLessonById(lessonId: string): Promise<LessonDetail> {
  return request<LessonDetail>(`/lessons/${lessonId}`);
}

export async function getLessonContext(
  lessonId: string,
): Promise<LessonContext> {
  return request<LessonContext>(`/lessons/${lessonId}/context`);
}

export async function sendTutorChat(payload: {
  messages: TutorChatMessage[];
  subject?: string;
  lessonId?: string | null;
}): Promise<TutorChatResponse> {
  return request<TutorChatResponse>("/ai-tutor/chat", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Generates speech from text using ElevenLabs via the backend.
 * Returns a URL to the audio blob.
 */
export async function generateTutorSpeech(text: string): Promise<string> {
  const token = getToken();
  const response = await fetch("/ai-tutor/speak", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Failed to generate speech" }));
    throw new Error(errorData.message || "Failed to generate speech");
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

export async function getNextLesson(
  lessonId: string,
): Promise<NextLessonResult> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const res = await fetch(`/lessons/${lessonId}/next`, { headers });
  const json = await res.json();
  return json.data as NextLessonResult;
}

/* -----------------------------------------
   Progress
----------------------------------------- */
export async function getMyProgress(
  courseId: string,
): Promise<ProgressResponse> {
  return request<ProgressResponse>(`/users/me/progress?courseId=${courseId}`);
}

/* -----------------------------------------
   Attempts
----------------------------------------- */
export async function submitAttempt(
  lessonId: string,
  score: number,
): Promise<AttemptResult> {
  return request<AttemptResult>(`/lessons/${lessonId}/attempts`, {
    method: "POST",
    body: JSON.stringify({ score }),
  });
}

export interface AttemptRecord {
  id: string;
  score: number;
  passed: boolean;
  completed_at: string;
  lesson_id: string;
  lesson_title: string;
  lesson_order: number;
  course_id: string;
  course_title: string;
  level_name: string;
}

export interface AttemptsResponse {
  attempts: AttemptRecord[];
  totalAttempts: number;
  passedAttempts: number;
  avgScore: number;
}

export async function getMyAttempts(): Promise<AttemptsResponse> {
  return request<AttemptsResponse>("/users/me/attempts");
}

/* -----------------------------------------
   Study Stats
----------------------------------------- */
export interface StudyStatMonth {
  month: string;
  study: number;
  exams: number;
}

export async function getStudyStats(months = 6): Promise<StudyStatMonth[]> {
  const data = await request<{ stats: StudyStatMonth[] }>(
    `/users/me/study-stats?months=${months}`,
  );
  return data.stats;
}

export interface DbNotification {
  id: string;
  title: string;
  message: string;
  target: string;
  created_at: string;
}

export async function getMyNotifications(): Promise<DbNotification[]> {
  const data = await request<{ notifications: DbNotification[] }>(
    "/users/me/notifications",
  );
  return data.notifications;
}

/* -----------------------------------------
   Admin types
----------------------------------------- */
export interface AdminStats {
  total_students: number;
  total_subjects: number;
  total_lessons: number;
  active_enrollments: number;
}

export interface AdminStudent {
  id: string;
  name: string;
  email: string;
  role: string;
  is_verified: boolean;
  created_at: string;
  enrolled_level: string | null;
  selected_courses: number;
  deleted_at?: string | null;
}

export interface AdminStudentDetail {
  student: AdminStudent;
  courses: { title: string; is_published: boolean; level_name: string }[];
  attempts: { total: number; passed: number; avg_score: number };
}

export interface AdminPayment {
  id: string;
  user_id: string;
  amount: number;
  status: string;
  plan: string;
  created_at: string;
  user_name: string;
  user_email: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  target: string;
  created_by: string | null;
  created_at: string;
  created_by_name: string | null;
}

export interface AdminQuiz {
  id: string;
  lesson_id: string;
  pass_score: number;
  created_at: string;
}

export interface AdminQuestion {
  id: string;
  quiz_id: string;
  text: string;
  options: string[];
  correct_index: number;
  created_at: string;
}

/* -----------------------------------------
   Admin API functions
----------------------------------------- */
export async function getAdminStats(): Promise<AdminStats> {
  return request<AdminStats>("/admin/stats");
}

export async function getAdminCourses(levelId?: string): Promise<ApiCourse[]> {
  const qs = levelId ? `?levelId=${levelId}` : "";
  const data = await request<{ courses: ApiCourse[] }>(`/admin/courses${qs}`);
  return data.courses;
}

export async function getAdminStudents(
  status?: string,
): Promise<AdminStudent[]> {
  const qs = status ? `?status=${status}` : "";
  const data = await request<{ students: AdminStudent[] }>(
    `/admin/students${qs}`,
  );
  return data.students;
}

export async function getAdminStudentById(
  id: string,
): Promise<AdminStudentDetail> {
  return request<AdminStudentDetail>(`/admin/students/${id}`);
}

export async function deleteAdminUser(id: string): Promise<void> {
  await request(`/admin/users/${id}`, { method: "DELETE" });
}

export async function restoreAdminUser(id: string): Promise<void> {
  await request(`/admin/users/${id}/restore`, { method: "POST" });
}

export async function getAdminPayments(): Promise<AdminPayment[]> {
  const data = await request<{ payments: AdminPayment[] }>("/admin/payments");
  return data.payments;
}

export async function verifyPayment(id: string): Promise<AdminPayment> {
  const data = await request<{ payment: AdminPayment }>(
    `/admin/payments/${id}/verify`,
    { method: "PUT" },
  );
  return data.payment;
}

export async function getAdminNotifications(): Promise<AdminNotification[]> {
  const data = await request<{ notifications: AdminNotification[] }>(
    "/admin/notifications",
  );
  return data.notifications;
}

export async function createAdminNotification(payload: {
  title: string;
  message: string;
  target?: string;
}): Promise<AdminNotification> {
  const data = await request<{ notification: AdminNotification }>(
    "/admin/notifications",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
  return data.notification;
}

/* Levels admin */
export async function adminCreateLevel(name: string): Promise<Level> {
  const data = await request<{ level: Level }>("/levels", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
  return data.level;
}

export async function adminUpdateLevel(
  id: string,
  name: string,
): Promise<Level> {
  const data = await request<{ level: Level }>(`/levels/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name }),
  });
  return data.level;
}

export async function adminDeleteLevel(id: string): Promise<void> {
  await request(`/levels/${id}`, { method: "DELETE" });
}

/* Courses admin */
export async function adminCreateCourse(payload: {
  title: string;
  description?: string;
  levelId: string;
}): Promise<ApiCourse> {
  const data = await request<{ course: ApiCourse }>("/courses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.course;
}

export async function adminUpdateCourse(
  id: string,
  payload: { title?: string; description?: string; levelId?: string },
): Promise<ApiCourse> {
  const data = await request<{ course: ApiCourse }>(`/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.course;
}

export async function adminDeleteCourse(id: string): Promise<void> {
  await request(`/courses/${id}`, { method: "DELETE" });
}

export async function adminPublishCourse(
  id: string,
  isPublished: boolean,
): Promise<ApiCourse> {
  const data = await request<{ course: ApiCourse }>(`/courses/${id}/publish`, {
    method: "PATCH",
    body: JSON.stringify({ isPublished }),
  });
  return data.course;
}

/* Lessons admin */
export async function adminCreateLesson(
  courseId: string,
  payload: { title: string; description?: string; order?: number },
): Promise<ApiLesson> {
  const data = await request<{ lesson: ApiLesson }>(
    `/courses/${courseId}/lessons`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
  return data.lesson;
}

export async function adminUpdateLesson(
  id: string,
  payload: { title?: string; description?: string; order?: number },
): Promise<ApiLesson> {
  const data = await request<{ lesson: ApiLesson }>(`/lessons/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.lesson;
}

export async function adminDeleteLesson(id: string): Promise<void> {
  await request(`/lessons/${id}`, { method: "DELETE" });
}

export async function adminAddLessonContent(
  lessonId: string,
  payload: { type: string; contentUrl?: string; textContent?: string },
): Promise<LessonContentItem> {
  const data = await request<{ content: LessonContentItem }>(
    `/lessons/${lessonId}/content`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
  return data.content;
}

export async function adminGetLessonContent(
  lessonId: string,
): Promise<LessonContentMap> {
  const data = await request<{ content: LessonContentMap }>(
    `/lessons/${lessonId}/content`,
  );
  return data.content;
}

/* Quizzes admin */
export async function getQuizByLesson(
  lessonId: string,
): Promise<{ quiz: AdminQuiz | null; questions: AdminQuestion[] }> {
  return request<{ quiz: AdminQuiz | null; questions: AdminQuestion[] }>(
    `/quizzes/${lessonId}`,
  );
}

export async function adminCreateOrUpdateQuiz(payload: {
  lessonId: string;
  passScore?: number;
}): Promise<AdminQuiz> {
  const data = await request<{ quiz: AdminQuiz }>("/quizzes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.quiz;
}

export async function adminAddQuestion(
  quizId: string,
  payload: { text: string; options: string[]; correctIndex: number },
): Promise<AdminQuestion> {
  const data = await request<{ question: AdminQuestion }>(
    `/quizzes/${quizId}/questions`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
  return data.question;
}

export async function adminDeleteQuestion(questionId: string): Promise<void> {
  await request(`/quizzes/questions/${questionId}`, { method: "DELETE" });
}

export async function adminEliteQuizBuild(
  lessonId: string,
  questionCount: number = 5
): Promise<{ message: string; count: number }> {
  return request<{ message: string; count: number }>(`/quizzes/${lessonId}/elite-build`, {
    method: "POST",
    body: JSON.stringify({ questionCount }),
  });
}

/* -----------------------------------------
   Lesson Authoring — Types
----------------------------------------- */
export interface ExplanationImage {
  url: string;
  type: "2D" | "REAL" | "3D";
}

export interface ApiTopic {
  id: string;
  lesson_id: string;
  title: string;
  topic_order: number;
  created_at: string;
}

export interface ApiSubtopic {
  id: string;
  topic_id: string;
  title: string;
  subtopic_order: number;
  created_at: string;
}

export interface ApiExplanationBlock {
  id: string;
  subtopic_id: string;
  text_content: string;
  images: ExplanationImage[];
  block_order: number;
  created_at: string;
}

export interface ApiExperiment {
  id: string;
  title: string;
  description: string;
  subject: string;
  topic_tag: string;
  url: string | null;
  sim_type: string | null;
  config?: any;
  created_at: string;
}

export interface SubtopicExperiment {
  subtopic_id: string;
  experiment_id: string;
  position: number;
  placement: "before" | "between" | "after";
  display_mode: "inline" | "modal";
  title_override: string | null;
  description_override: string | null;
  observe_prompt: string | null;
  try_prompt: string | null;
  exp_title: string;
  exp_description: string;
  subject: string;
  topic_tag: string;
  url: string | null;
  config?: any;
}

export interface ApiSubtopicWithExplanations extends ApiSubtopic {
  explanations: ApiExplanationBlock[];
  experiments: SubtopicExperiment[];
}

export interface ApiTopicWithSubtopics extends ApiTopic {
  subtopics: ApiSubtopicWithExplanations[];
}

/* -----------------------------------------
   Topics
----------------------------------------- */
export async function getTopics(lessonId: string): Promise<ApiTopic[]> {
  const data = await request<{ topics: ApiTopic[] }>(
    `/topics?lessonId=${lessonId}`,
  );
  return data.topics;
}

export async function createTopic(
  lessonId: string,
  title: string,
): Promise<ApiTopic> {
  const data = await request<{ topic: ApiTopic }>("/topics", {
    method: "POST",
    body: JSON.stringify({ lessonId, title }),
  });
  return data.topic;
}

export async function updateTopic(
  id: string,
  payload: { title?: string; order?: number },
): Promise<ApiTopic> {
  const data = await request<{ topic: ApiTopic }>(`/topics/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.topic;
}

export async function deleteTopic(id: string): Promise<void> {
  await request(`/topics/${id}`, { method: "DELETE" });
}

/* -----------------------------------------
   Subtopics
----------------------------------------- */
export async function getSubtopics(topicId: string): Promise<ApiSubtopic[]> {
  const data = await request<{ subtopics: ApiSubtopic[] }>(
    `/subtopics?topicId=${topicId}`,
  );
  return data.subtopics;
}

export async function createSubtopic(
  topicId: string,
  title: string,
): Promise<ApiSubtopic> {
  const data = await request<{ subtopic: ApiSubtopic }>("/subtopics", {
    method: "POST",
    body: JSON.stringify({ topicId, title }),
  });
  return data.subtopic;
}

export async function updateSubtopic(
  id: string,
  payload: { title?: string; order?: number },
): Promise<ApiSubtopic> {
  const data = await request<{ subtopic: ApiSubtopic }>(`/subtopics/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.subtopic;
}

export async function deleteSubtopic(id: string): Promise<void> {
  await request(`/subtopics/${id}`, { method: "DELETE" });
}

/* -----------------------------------------
   Explanation Blocks
----------------------------------------- */
export async function getLessonStructure(
  lessonId: string,
): Promise<ApiTopicWithSubtopics[]> {
  const data = await request<{ structure: ApiTopicWithSubtopics[] }>(
    `/explanations/lesson/${lessonId}/structure`,
  );
  return data.structure;
}

export async function getExplanations(
  subtopicId: string,
): Promise<ApiExplanationBlock[]> {
  const data = await request<{ explanations: ApiExplanationBlock[] }>(
    `/explanations?subtopicId=${subtopicId}`,
  );
  return data.explanations;
}

export async function createExplanation(
  subtopicId: string,
  textContent = "",
  images: ExplanationImage[] = [],
): Promise<ApiExplanationBlock> {
  const data = await request<{ explanation: ApiExplanationBlock }>(
    "/explanations",
    {
      method: "POST",
      body: JSON.stringify({ subtopicId, textContent, images }),
    },
  );
  return data.explanation;
}

export async function updateExplanation(
  id: string,
  payload: {
    textContent?: string;
    images?: ExplanationImage[];
    order?: number;
  },
): Promise<ApiExplanationBlock> {
  const data = await request<{ explanation: ApiExplanationBlock }>(
    `/explanations/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
  return data.explanation;
}

export async function deleteExplanation(id: string): Promise<void> {
  await request(`/explanations/${id}`, { method: "DELETE" });
}

/* -----------------------------------------
   Elite Lesson Builder
----------------------------------------- */
export interface SyllabusTopic {
  title: string;
  subtopics: string[];
}

export interface SyllabusInput {
  course: string;
  topics: SyllabusTopic[];
}

export interface EliteBuildStats {
  topics: number;
  subtopics: number;
}

export interface EliteBuildResult {
  lessonId: string;
  lessonTitle: string;
  structure: ApiTopicWithSubtopics[];
  stats: EliteBuildStats;
}

export async function adminEliteBuild(
  lessonId: string,
  syllabus: SyllabusInput,
  techniques: string[],
): Promise<EliteBuildResult> {
  return request<EliteBuildResult>(`/admin/lessons/${lessonId}/elite-build`, {
    method: "POST",
    body: JSON.stringify({ syllabus, techniques }),
  });
}

export async function adminEliteBuildPreview(
  lessonId: string,
  payload: {
    course: string;
    topicTitle: string;
    subtopicTitle: string;
    techniques: string[];
  },
): Promise<{ html: string }> {
  return request<{ html: string }>(
    `/admin/lessons/${lessonId}/elite-build/preview`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function adminRefineBlock(
  lessonId: string,
  payload: {
    course: string;
    topicTitle: string;
    subtopicTitle: string;
    existingHtml: string;
    instruction: string;
    techniques: string[];
  },
): Promise<{ html: string }> {
  return request<{ html: string }>(
    `/admin/lessons/${lessonId}/refine-block`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

/* -----------------------------------------
   Public quiz list (student)
----------------------------------------- */
export interface PublicQuizQuestion {
  id: string;
  quiz_id: string;
  text: string;
  options: string[];
  correct_index: number;
}

export interface PublicQuiz {
  id: string;
  lesson_id: string;
  lesson_title: string;
  course_id: string;
  course_title: string;
  pass_score: number;
  question_count: number;
  questions: PublicQuizQuestion[];
}

export async function getAllQuizzes(): Promise<PublicQuiz[]> {
  const data = await request<{ quizzes: PublicQuiz[] }>("/quizzes/all");
  return data.quizzes;
}

/* -----------------------------------------
   Schedule / Planner
----------------------------------------- */
export interface ScheduleSession {
  id: string;
  user_id: string;
  course_id: string | null;
  lesson_id: string | null;
  title: string;
  date: string;
  time: string;
  status: "pending" | "completed" | "missed";
  snoozed_until: string | null;
  created_at: string;
  course_title: string | null;
  lesson_title: string | null;
  lesson_order: number | null;
}

export interface ScheduleStats {
  completed: number;
  pending: number;
  missed: number;
  total: number;
  streak: number;
}

export async function getScheduleSessions(
  params: { month?: string; date?: string } = {},
): Promise<ScheduleSession[]> {
  const qs = new URLSearchParams(params as Record<string, string>).toString();
  const data = await request<{ sessions: ScheduleSession[] }>(
    `/schedule${qs ? `?${qs}` : ""}`,
  );
  return data.sessions;
}

export async function getScheduleStats(): Promise<ScheduleStats> {
  const data = await request<ScheduleStats>("/schedule/stats");
  return data;
}

export async function createScheduleSession(payload: {
  courseId?: string;
  lessonId?: string;
  title: string;
  date: string;
  time: string;
}): Promise<ScheduleSession> {
  const data = await request<{ session: ScheduleSession }>("/schedule", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.session;
}

export async function updateScheduleSession(
  id: string,
  payload: Partial<{
    status: string;
    date: string;
    time: string;
    snoozedUntil: string | null;
    title: string;
    courseId: string | null;
    lessonId: string | null;
  }>,
): Promise<ScheduleSession> {
  const data = await request<{ session: ScheduleSession }>(`/schedule/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.session;
}

export async function deleteScheduleSession(id: string): Promise<void> {
  await request(`/schedule/${id}`, { method: "DELETE" });
}

export async function clearSchedule(): Promise<void> {
  await request("/schedule/clear-all", { method: "DELETE" });
}

export async function markMissedSessions(): Promise<{ markedMissed: number }> {
  const data = await request<{ markedMissed: number }>(
    "/schedule/mark-missed",
    { method: "POST" },
  );
  return data;
}

export async function smartGenerateSchedule(payload: {
  sessionsPerWeek?: number;
  weeksAhead?: number;
  startDate?: string;
}): Promise<{ created: number; sessions: ScheduleSession[] }> {
  const data = await request<{ created: number; sessions: ScheduleSession[] }>(
    "/schedule/smart-generate",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
  return data;
}

export async function uploadExperimentAsset(
  file: File,
): Promise<{ url: string; filename: string }> {
  const token = getToken();
  const formData = new FormData();
  formData.append("asset", file);

  const res = await fetch(`${BASE}/upload/experiment-asset`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Upload failed.");
  return json.data;
}
/* -----------------------------------------
   Structured Group Discussions
----------------------------------------- */

export interface DiscussionRecommendedGroup {
  id: string;
  name: string;
  topic_title: string;
  subject: string;
  lesson_title: string;
  current_members: number;
  max_members: number;
  recommendation_reason: string;
}

export interface DiscussionQuestion {
  id: string;
  text: string;
  status:
    | "Unanswered"
    | "In Discussion"
    | "Proposed Answer"
    | "Finalized"
    | "Completed";
  thread_id: string;
}

export interface DiscussionResource {
  id: string;
  title: string;
  url: string;
  type: string;
}

export interface DiscussionSubtopic {
  id: string;
  title: string;
  isUnlocked: boolean;
  isCompleted: boolean;
  questions: DiscussionQuestion[];
  resources: DiscussionResource[];
}

export interface DiscussionMember {
  id: string;
  name: string;
  avatar_url: string | null;
  role: "member" | "moderator" | "creator";
}

export interface DiscussionGroup {
  id: string;
  name: string;
  topic_title: string;
  subject: string;
  status: "Active" | "Archived";
  deadline: string;
  max_members: number;
  current_members: number;
  daily_start_time: string;
  active_subtopic_id: string;
  members: DiscussionMember[];
  subtopics: DiscussionSubtopic[];
  is_private: boolean;
  next_action?: { text: string; type: string; role: string };
}

export interface DiscussionMessage {
  id: string;
  user_id: string;
  user_name: string;
  avatar_url: string | null;
  content: string;
  is_proposed_answer: boolean;
  is_final_answer: boolean;
  attachment_url: string | null;
  attachment_type: string | null;
  vote_count: number;
  has_voted: boolean;
  created_at: string;
}

export interface DiscussionThread {
  id: string;
  question_id: string;
  question_text: string;
  subtopic_title: string;
  draft_content: string;
  final_answer_text: string | null;
  messages: DiscussionMessage[];
  contributors: { name: string; avatar_url: string | null }[];
}

export async function getRecommendedDiscussions(): Promise<
  DiscussionRecommendedGroup[]
> {
  return request<DiscussionRecommendedGroup[]>(
    "/discussions/groups/recommended",
  );
}

export async function getJoinedDiscussions(): Promise<DiscussionGroup[]> {
  return request<DiscussionGroup[]>("/discussions/groups");
}

export async function getGroupDetails(
  groupId: string,
): Promise<DiscussionGroup> {
  return request<DiscussionGroup>(`/discussions/groups/${groupId}`);
}

export async function getDiscussionThread(
  threadId: string,
): Promise<DiscussionThread> {
  return request<DiscussionThread>(`/discussions/threads/${threadId}`);
}

export async function postDiscussionMessage(
  threadId: string,
  payload: {
    content: string;
    is_proposed_answer?: boolean;
    attachment_url?: string;
    attachment_type?: string;
  },
): Promise<DiscussionMessage> {
  return request<DiscussionMessage>(
    `/discussions/threads/${threadId}/messages`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function updateDiscussionDraft(
  threadId: string,
  content: string,
): Promise<void> {
  await request(`/discussions/threads/${threadId}/draft`, {
    method: "PUT",
    body: JSON.stringify({ content }),
  });
}

export async function finalizeDiscussionDraft(threadId: string): Promise<void> {
  await request(`/discussions/threads/${threadId}/finalize-draft`, {
    method: "POST",
  });
}

export async function toggleDiscussionVote(
  target_id: string,
  target_type: "message" | "suggestion",
): Promise<{ action: string; count: number }> {
  return request<{ action: string; count: number }>(
    "/discussions/votes/toggle",
    {
      method: "POST",
      body: JSON.stringify({ target_id, target_type }),
    },
  );
}

export async function joinDiscussionGroup(groupId: string): Promise<void> {
  await request(`/discussions/groups/${groupId}/join`, { method: "POST" });
}

export async function getAvailableDiscussionTopics(): Promise<
  { id: string; title: string; lesson_title: string }[]
> {
  return request<{ id: string; title: string; lesson_title: string }[]>(
    "/discussions/groups/available-topics",
  );
}

export async function createDiscussionGroup(payload: {
  topic_id: string;
  name: string;
  deadline: string;
  max_members: number;
  daily_start_time: string;
  is_private: boolean;
  invitations: string[];
}): Promise<DiscussionGroup> {
  return request<DiscussionGroup>("/discussions/groups", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateNotificationPrefs(
  prefs: Record<string, boolean>,
): Promise<Record<string, boolean>> {
  const data = await request<{ notification_prefs: Record<string, boolean> }>(
    "/users/me/notification-prefs",
    {
      method: "PATCH",
      body: JSON.stringify(prefs),
    },
  );
  return data.notification_prefs;
}

export async function updateAppPrefs(
  prefs: Record<string, any>,
): Promise<Record<string, any>> {
  const data = await request<{ app_prefs: Record<string, any> }>(
    "/users/me/app-prefs",
    {
      method: "PATCH",
      body: JSON.stringify(prefs),
    },
  );
  return data.app_prefs;
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await request("/users/me/change-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface UserSession {
  id: string;
  device_name: string;
  os: string;
  location: string;
  last_active: string;
  created_at: string;
}

export async function getSessions(): Promise<UserSession[]> {
  const data = await request<{ sessions: UserSession[] }>("/users/me/sessions");
  return data.sessions;
}

export async function revokeSession(sessionId: string): Promise<void> {
  await request(`/users/me/sessions/${sessionId}`, { method: "DELETE" });
}
