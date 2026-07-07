import { ChatWorkspace } from "@/components/chat/chat-workspace";
import { getActiveModelInfo } from "@/lib/ai/provider";

export default function Home() {
  // Resolved server-side (no secrets) and handed to the client for display.
  const modelInfo = getActiveModelInfo();
  return <ChatWorkspace modelInfo={modelInfo} />;
}
