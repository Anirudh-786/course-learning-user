// ApiServices/apiService.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../ApiServices/store";

export const apiService = createApi({
  reducerPath: "apiService",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://course-learning-backend.onrender.com/api/",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  endpoints: (builder) => ({
    // 🔹 Get all categories
    getAllCategories: builder.query({
      query: () => ({ url: "category", method: "GET" }),
    }),

    // 🔹 Get all courses
    getAllCourses: builder.query({
      query: () => ({ url: "course", method: "GET" }),
    }),

    // 🔹 Send OTP
    sendOtp: builder.mutation({
      query: ({ mobile }) => ({
        url: "customer/send-otp",
        method: "POST",
        body: { mobile },
      }),
    }),

    // 🔹 Verify OTP
    verifyOtp: builder.mutation({
      query: ({ mobile, otp }) => ({
        url: "customer/verify-otp",
        method: "POST",
        body: { mobile, otp },
      }),
    }),

    // 🔹 Get Profile
    getProfile: builder.query({
      query: (id) => `customer/${id}`,
    }),

    // 🔹 Update Profile
    updateProfile: builder.mutation({
      query: (payload) => {
        const formData = new FormData();
        formData.append("name", payload.name);
        formData.append("email", payload.email);
        formData.append("mobile", payload.mobile);
        formData.append("address", payload.address);
        formData.append("appLanguage", payload.appLanguage);
        formData.append("gender", payload.gender);
        formData.append("dob", payload.dob);

        if (payload.picture) {
          formData.append("picture", {
            uri: payload.picture,
            name: "profile.jpg",
            type: "image/jpeg",
          } as any);
        }

        return {
          url: `customer/${payload.id}`,
          method: "PUT",
          body: formData,
        };
      },
    }),

    // 🔹 Get quizzes by category
    getQuizzesByCategory: builder.query({
      query: (category) => ({
        url: `quize?category=${encodeURIComponent(category)}`,
        method: "GET",
      }),
    }),

    // 🔹 Get quizzes by course ID
    getQuizzesByCourse: builder.query({
      query: (courseId) => ({
        url: `quize?courseId=${courseId}`,
        method: "GET",
      }),
    }),

    // 🔹 Get course by ID
    getCourseById: builder.query({
      query: (id) => ({
        url: `course/${id}`,
        method: "GET",
      }),
    }),

    // 🔹 Get category-wise quizzes
    getCategoryWiseQuizzes: builder.query({
      query: () => ({
        url: "quize/categoryWise",
        method: "GET",
      }),
    }),

    // 🔹 Get courses by category
    getCoursesByCategory: builder.query({
      query: (category: string) => ({
        url: `course?category=${encodeURIComponent(category)}&limit=100`,
        method: "GET",
      }),
    }),

    // 🔹 Submit Quiz
    submitQuiz: builder.mutation({
      query: (payload) => ({
        url: "customer/submitQuiz",
        method: "POST",
        body: payload,
      }),
    }),

    // 🔹 Submit Exam
    submitExam: builder.mutation({
      query: (payload) => ({
        url: "customer/submitExam",
        method: "POST",
        body: payload,
      }),
    }),

    // 🔹 Get Exams by Course & Type
    getExamsByCourseAndType: builder.query({
      query: ({
        courseId,
        examType,
      }: {
        courseId: string;
        examType: string;
      }) => ({
        url: `exam?course=${courseId}&examtype=${examType}`,
        method: "GET",
      }),
    }),

    // 🔹 Request Certificate
    requestCertificate: builder.mutation({
      query: ({ customerId, courseId }) => ({
        url: "customer/certificate",
        method: "POST",
        body: { customerId, courseId },
      }),
    }),

    // 🔹 Get Coupons
    getCouponsByCustomer: builder.query({
      query: (customerId) => ({
        url: `customer/getCoupons/${customerId}`,
        method: "GET",
      }),
    }),

    // 🔹 Create Transaction
    createTransaction: builder.mutation({
      query: (payload) => ({
        url: "transaction/create",
        method: "POST",
        body: payload,
      }),
    }),

    // ✅ Change Reminder Status (PUT)
    changeReminderStatus: builder.mutation({
      query: ({ customerId, reminderId, status }) => ({
        url: "reminders/daily-learning/status-change",
        method: "PUT",
        body: { customerId, reminderId, status },
      }),
    }),

    // ✅ Delete Reminder (DELETE)
    deleteReminder: builder.mutation({
      query: ({ customerId, reminderId }) => ({
        url: `reminders/${customerId}/daily/${reminderId}`,
        method: "DELETE",
      }),
    }),

    // ✅ Create Daily Reminder
    createDailyReminder: builder.mutation({
      query: ({
        customerId,
        enabled,
        title,
        time,
        days,
        notificationChannels,
      }) => ({
        url: `reminders/${customerId}/daily`,
        method: "POST",
        body: {
          enabled,
          title,
          time,
          days,
          notificationChannels,
        },
      }),
    }),

    // ✅ Video Progress
    updateVideoProgress: builder.mutation({
      query: ({
        customerId,
        courseId,
        videoIndex,
        watchedDuration,
        totalDuration,
      }) => ({
        url: `customer/updateVideoProgress/${customerId}`,
        method: "POST",
        body: {
          courseId,
          videoIndex,
          watchedDuration,
          totalDuration,
        },
      }),
    }),

    // ✅ Get Notifications by Type
    getNotificationsByType: builder.query({
      query: ({ studentId, type }) => ({
        url: `notification/students/${studentId}/notifications?type=${type}`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  useSendOtpMutation,
  useVerifyOtpMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetAllCategoriesQuery,
  useGetCategoryWiseQuizzesQuery,
  useGetQuizzesByCategoryQuery,
  useGetQuizzesByCourseQuery,
  useGetAllCoursesQuery,
  useGetCourseByIdQuery,
  useGetCoursesByCategoryQuery,
  useSubmitQuizMutation,
  useSubmitExamMutation,
  useGetExamsByCourseAndTypeQuery,
  useRequestCertificateMutation,
  useGetCouponsByCustomerQuery,
  useCreateTransactionMutation,
  useCreateDailyReminderMutation,
  useChangeReminderStatusMutation,
  useDeleteReminderMutation,
  useGetNotificationsByTypeQuery,
  useUpdateVideoProgressMutation,
} = apiService;
