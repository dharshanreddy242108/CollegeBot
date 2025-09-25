import z from "zod";

export const ChatMessageSchema = z.object({
  id: z.number().optional(),
  session_id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  created_at: z.string().optional(),
});

export const ChatSessionSchema = z.object({
  id: z.number().optional(),
  session_id: z.string(),
  created_at: z.string().optional(),
});

export const SendMessageSchema = z.object({
  session_id: z.string(),
  message: z.string().min(1, "Message cannot be empty"),
});

export const GetMessagesSchema = z.object({
  session_id: z.string(),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type ChatSession = z.infer<typeof ChatSessionSchema>;
export type SendMessageRequest = z.infer<typeof SendMessageSchema>;
export type GetMessagesRequest = z.infer<typeof GetMessagesSchema>;

export interface ChatResponse {
  success: boolean;
  messages?: ChatMessage[];
  error?: string;
}
