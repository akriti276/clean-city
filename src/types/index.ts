// Shared type definitions for CleanCity

export type Role = "CITIZEN" | "WORKER" | "OFFICER" | "CONTRACTOR" | "ADMIN";

export type Category =
  | "PLASTIC"
  | "ORGANIC"
  | "ELECTRONIC"
  | "CONSTRUCTION"
  | "HAZARDOUS"
  | "MEDICAL"
  | "MIXED";

export type Status =
  | "SUBMITTED"
  | "VERIFIED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "PENDING_REVIEW"
  | "RESOLVED"
  | "REJECTED";

export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type Volume = "SMALL" | "MEDIUM" | "LARGE" | "MASSIVE";

export interface JWTPayload {
  userId: string;
  email: string;
  role: Role;
  name: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export const CATEGORIES: { value: Category; label: string; icon: string }[] = [
  { value: "PLASTIC", label: "Plastic Waste", icon: "🧴" },
  { value: "ORGANIC", label: "Organic Waste", icon: "🍂" },
  { value: "ELECTRONIC", label: "Electronic Waste", icon: "💻" },
  { value: "CONSTRUCTION", label: "Construction Waste", icon: "🏗️" },
  { value: "HAZARDOUS", label: "Hazardous Waste", icon: "☢️" },
  { value: "MEDICAL", label: "Medical Waste", icon: "🏥" },
  { value: "MIXED", label: "Mixed Waste", icon: "🗑️" },
];

export const STATUSES: { value: Status; label: string; color: string }[] = [
  { value: "SUBMITTED", label: "Submitted", color: "#6366f1" },
  { value: "VERIFIED", label: "Verified", color: "#8b5cf6" },
  { value: "ASSIGNED", label: "Assigned", color: "#f59e0b" },
  { value: "IN_PROGRESS", label: "In Progress", color: "#3b82f6" },
  { value: "PENDING_REVIEW", label: "Pending Review", color: "#ec4899" },
  { value: "RESOLVED", label: "Resolved", color: "#10b981" },
  { value: "REJECTED", label: "Rejected", color: "#ef4444" },
];

export const SEVERITIES: { value: Severity; label: string; color: string }[] = [
  { value: "LOW", label: "Low", color: "#22c55e" },
  { value: "MEDIUM", label: "Medium", color: "#f59e0b" },
  { value: "HIGH", label: "High", color: "#f97316" },
  { value: "CRITICAL", label: "Critical", color: "#ef4444" },
];
