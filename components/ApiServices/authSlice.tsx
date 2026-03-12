import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Course {
  _id: string;
  courseName: string;
  courseCode: string;
  thumbnail: string;
  description: string;
  price: number;
  category?: any;
  instructor?: any;
  content?: any[];
  resources?: any[];
  totalStudents?: number;
  averageRating?: number;
}

interface Reminder {
  notificationChannels: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
  enabled: boolean;
  title: string;
  time: string;
  days: string[];
  _id: string;
}

interface Reminders {
  classReminder: Reminder[];
  dailyLearningReminder: Reminder[];
}

interface VideoProgress {
  course: string;
  videoIndex: number;
  watchedDuration: string;
  totalDuration: string;
  completed: boolean;
  _id: string;
  lastWatchedAt: string;
}

interface QuizResult {
  quiz: string;
  obtainedMarks: number;
  totalMarks: number;
  passed: boolean;
  attemptedQues?: number;
  answers?: any[];
  attemptedAt?: string;
  _id?: string;
}

interface ExamResult {
  exam: string;
  obtainedMarks: number;
  totalMarks: number;
  correctAnswers: number;
  incorrectAnswers: number;
  attempted: number;
  passed: boolean;
  answers: any[];
}

interface CourseCertificate {
  course: Course;
  pdf: string;
  issuedOn: string;
  status: string;
  _id: string;
}

export interface Customer {
  _id: string;
  name: string;
  mobile: string;
  email?: string;
  picture: string;
  gender: string;
  address?: string;
  dob?: string;
  courses: Course[];
  reminders?: Reminders;
  videoProgress?: VideoProgress[];
  quizResults?: QuizResult[];
  examResults?: ExamResult[];
  courseCertificates?: CourseCertificate[];
  attendance?: any[];
  appLanguage: string;
  referralCode: string;
  isOtpVerified: boolean;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthState {
  isLoggedIn: boolean;
  token: string | null;
  user: Customer | null;
  loggedInAt: number | null; // ✅ NEW
}

const initialState: AuthState = {
  isLoggedIn: false,
  token: null,
  user: null,
  loggedInAt: null,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // ✅ LOGIN
    setLoginResponse: (
      state,
      action: PayloadAction<{ token: string; user: Customer }>
    ) => {
      const loginTime = Date.now();

      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isLoggedIn = true;
      state.loggedInAt = loginTime;

      AsyncStorage.setItem(
        "authData",
        JSON.stringify({
          token: action.payload.token,
          user: action.payload.user,
          loggedInAt: loginTime,
        })
      ).catch(console.error);
    },

    // ✅ LOGOUT
    resetAuth: (state) => {
      state.token = null;
      state.user = null;
      state.isLoggedIn = false;
      state.loggedInAt = null;

      AsyncStorage.removeItem("authData").catch(console.error);
    },

    // ✅ RESTORE
    restoreAuth: (
      state,
      action: PayloadAction<{
        token: string;
        user: Customer;
        loggedInAt: number;
      }>
    ) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.loggedInAt = action.payload.loggedInAt;
      state.isLoggedIn = true;
    },
  },
});

export const { setLoginResponse, resetAuth, restoreAuth } =
  authSlice.actions;

export default authSlice.reducer;
