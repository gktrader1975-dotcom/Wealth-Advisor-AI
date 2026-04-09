import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { 
  useListOpenaiConversations, 
  useCreateOpenaiConversation, 
  useDeleteOpenaiConversation,
  useGetOpenaiConversation,
  useListOpenaiMessages
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Trash2, Send, Bot, User, AlertTriangle, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListOpenaiConversationsQueryKey, getListOpenaiMessagesQueryKey } from "@workspace/api-client-react";
import { cn, formatDate } from "@/lib/utils";

export default function Advisor() {
  const { data: conversations, isLoading: loadingConversations } = useListOpenaiConversations();
  const createConversation = useCreateOpenaiConversation();
  const deleteConversation = useDeleteOpenaiConversation();
  
  const [activeId, setActiveId] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (conversations && conversations.length > 0 && !activeId) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId]);

  const handleCreate = () => {
    createConversation.mutate({ data: { title: "New Conversation" } }, {
      onSuccess: (conv) => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        setActiveId(conv.id);
      },
      onError: (err) => {
        toast({ title: "Failed to create conversation", description: err.error, variant: "destructive" });
      }
    });
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this conversation?")) return;
    deleteConversation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        if (activeId === id) {
          setActiveId(null);
        }
      }
    });
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] gap-6">
      <Card className="w-80 flex flex-col bg-card border-border shrink-0">
        <CardHeader className="pb-4 border-b border-border">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-mono">CONVERSATIONS</CardTitle>
            <Button size="icon" variant="ghost" onClick={handleCreate} disabled={createConversation.isPending}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {loadingConversations ? (
              Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
            ) : conversations?.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-4 font-mono">NO CONVERSATIONS</div>
            ) : (
              conversations?.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setActiveId(conv.id)}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-md cursor-pointer transition-colors group text-sm",
                    activeId === conv.id 
                      ? "bg-primary/20 text-primary-foreground border border-primary/50" 
                      : "hover:bg-muted/50 border border-transparent"
                  )}
                >
                  <div className="truncate pr-4 flex items-center">
                    <MessageSquare className="h-4 w-4 mr-2 shrink-0 opacity-70" />
                    <span className="truncate">{conv.title}</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/20"
                    onClick={(e) => handleDelete(conv.id, e)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </Card>

      <Card className="flex-1 flex flex-col bg-card border-border overflow-hidden">
        {activeId ? (
          <ChatArea conversationId={activeId} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
            <Bot className="h-12 w-12 mb-4 opacity-50" />
            <h3 className="text-lg font-medium font-mono">AI INVESTMENT ADVISOR</h3>
            <p className="text-sm mt-2 max-w-md text-center">
              Select a conversation or create a new one to begin. The advisor can help analyze markets, suggest asset allocations, and review portfolios.
            </p>
            <div className="mt-8 flex items-center text-xs text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md max-w-md">
              <AlertTriangle className="h-4 w-4 mr-2 shrink-0" />
              <p>IMPORTANT: This AI provides simulated analysis based on available data. It does not constitute regulated financial advice.</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function ChatArea({ conversationId }: { conversationId: number }) {
  const { data: conv } = useGetOpenaiConversation(conversationId, { query: { enabled: !!conversationId } });
  const { data: history, isLoading } = useListOpenaiMessages(conversationId, { query: { enabled: !!conversationId } });
  
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedResponse, setStreamedResponse] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, streamedResponse, isStreaming]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMessage = input.trim();
    setInput("");
    setIsStreaming(true);
    setStreamedResponse("");

    // Optimistically add user message to cache
    queryClient.setQueryData(getListOpenaiMessagesQueryKey(conversationId), (old: any) => {
      const msgs = old || [];
      return [...msgs, { id: Date.now(), conversationId, role: "user", content: userMessage, createdAt: new Date().toISOString() }];
    });

    try {
      const res = await fetch(`/api/openai/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMessage })
      });

      if (!res.ok) throw new Error("Failed to send message");
      
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      
      if (reader) {
        let done = false;
        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) {
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n').filter(l => l.startsWith('data: '));
            for (const line of lines) {
              const dataStr = line.slice(6);
              try {
                const data = JSON.parse(dataStr);
                if (data.content) {
                  setStreamedResponse(prev => prev + data.content);
                }
              } catch (e) {
                // Ignore parse errors on incomplete chunks
              }
            }
          }
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsStreaming(false);
      setStreamedResponse("");
      queryClient.invalidateQueries({ queryKey: getListOpenaiMessagesQueryKey(conversationId) });
    }
  };

  return (
    <>
      <CardHeader className="pb-4 border-b border-border shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-mono flex items-center">
            <Bot className="h-5 w-5 mr-2 text-primary" />
            {conv?.title || "CONVERSATION"}
          </CardTitle>
          <div className="text-xs text-muted-foreground font-mono">
            ID: {conversationId}
          </div>
        </div>
      </CardHeader>
      
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-6">
          {isLoading ? (
            <div className="flex justify-center py-4"><Skeleton className="h-8 w-8 rounded-full" /></div>
          ) : history?.length === 0 && !isStreaming ? (
            <div className="text-center text-muted-foreground py-8 text-sm font-mono">
              NO MESSAGES YET. START THE CONVERSATION.
            </div>
          ) : (
            <>
              {history?.map((msg) => (
                <div key={msg.id} className={cn("flex w-full", msg.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "flex max-w-[80%] rounded-lg p-4",
                    msg.role === 'user' ? "bg-primary/20 border border-primary/30 ml-12" : "bg-muted border border-border mr-12"
                  )}>
                    <div className="mr-3 shrink-0 mt-0.5">
                      {msg.role === 'user' ? <User className="h-4 w-4 text-primary" /> : <Bot className="h-4 w-4 text-muted-foreground" />}
                    </div>
                    <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                  </div>
                </div>
              ))}
              {isStreaming && (
                <div className="flex w-full justify-start">
                  <div className="flex max-w-[80%] rounded-lg p-4 bg-muted border border-border mr-12">
                    <div className="mr-3 shrink-0 mt-0.5">
                      <Bot className="h-4 w-4 text-muted-foreground animate-pulse" />
                    </div>
                    <div className="text-sm whitespace-pre-wrap leading-relaxed">
                      {streamedResponse}
                      <span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse align-middle" />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-border shrink-0 bg-card">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input 
            value={input} 
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about markets, asset allocation, or portfolio strategies..."
            className="flex-1 font-mono text-sm bg-background"
            disabled={isStreaming}
          />
          <Button type="submit" disabled={!input.trim() || isStreaming}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <div className="mt-2 text-center">
          <span className="text-[10px] text-muted-foreground uppercase font-mono tracking-widest flex items-center justify-center">
            <AlertTriangle className="h-3 w-3 mr-1 text-destructive" />
            AI advice is simulated. Not regulated financial advice.
          </span>
        </div>
      </div>
    </>
  );
}
