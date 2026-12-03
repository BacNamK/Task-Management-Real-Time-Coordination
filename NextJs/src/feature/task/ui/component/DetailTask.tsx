"use client";

import {
  Bookmark,
  CalendarDays,
  Clock3,
  Hourglass,
  MessageCircle,
  Pencil,
  Paperclip,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { createTaskComment, deleteTaskComment, getTaskComments, type TaskComment, updateTaskComment } from "../../service/task.action";
import NextLink from "next/link";
import { isQuickTask, setQuickTask } from "../../service/task.action";
import type { Task } from "../../service/task.type";
import type { CycleColumn } from "../../../board/service/board.type";
import Prototype from "./Prototype";
const formatLocalDateTime = (value: string | Date | null | undefined) => {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const DetailTask = ({
  task,
  close,
  cycleColumns,
  projectUuid,
}: {
  task: Task;
  close: () => void;
  cycleColumns: CycleColumn[];
  projectUuid: string;
}) => {
  const [isPinned, setIsPinned] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentError, setCommentError] = useState("");
  const [commentSending, setCommentSending] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");

  useEffect(() => {
    let active = true;
    isQuickTask(task.id)
      .then(({ pinned }) => active && setIsPinned(pinned))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [task.id]);

  useEffect(() => {
    let active = true;
    setCommentsLoading(true);
    getTaskComments(task.id)
      .then((items) => active && setComments(items))
      .catch(() => active && setCommentError("Could not load comments."))
      .finally(() => active && setCommentsLoading(false));
    return () => { active = false; };
  }, [task.id]);

  const submitComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = commentText.trim();
    if (!content || commentSending) return;
    setCommentSending(true);
    setCommentError("");
    const optimisticId = `pending-${Date.now()}`;
    const optimisticComment: TaskComment = {
      id: optimisticId,
      taskId: task.id,
      sendById: "",
      content,
      canEdit: false,
      user: { id: "", name: "You", avatar: null },
    };
    setComments((current) => [...current, optimisticComment]);
    setCommentText("");
    try {
      const created = await createTaskComment(task.id, content);
      setComments((current) => current.map((comment) => comment.id === optimisticId ? created : comment));
    } catch {
      setComments((current) => current.filter((comment) => comment.id !== optimisticId));
      setCommentText(content);
      setCommentError("Could not send comment. Please try again.");
    } finally {
      setCommentSending(false);
    }
  };

  const saveCommentEdit = async (commentId: string) => {
    const content = editingCommentText.trim();
    if (!content) return;
    const previousComments = comments;
    setComments((current) => current.map((comment) => comment.id === commentId ? { ...comment, content } : comment));
    setEditingCommentId(null);
    setEditingCommentText("");
    try {
      const updated = await updateTaskComment(task.id, commentId, content);
      setComments((current) => current.map((comment) => comment.id === commentId ? updated : comment));
      setCommentError("");
    } catch {
      setComments(previousComments);
      setEditingCommentId(commentId);
      setEditingCommentText(content);
      setCommentError("Could not update comment. Please try again.");
    }
  };

  const removeComment = async (commentId: string) => {
    const previousComments = comments;
    setComments((current) => current.filter((comment) => comment.id !== commentId));
    try {
      await deleteTaskComment(task.id, commentId);
      setCommentError("");
    } catch {
      setComments(previousComments);
      setCommentError("Could not delete comment. Please try again.");
    }
  };

  const toggleQuickTask = () => {
    const nextPinned = !isPinned;
    setIsPinned(nextPinned);
    startTransition(async () => {
      try {
        const result = await setQuickTask(task.id, nextPinned);
        setIsPinned(result.pinned);
      } catch {
        setIsPinned(!nextPinned);
      }
    });
  };

  const createdAt = formatLocalDateTime(task.createdAt);
  const dueDate = formatLocalDateTime(task.dueDate);

  const t = cycleColumns;
  const stage = t.filter((item) => item.position == task.position);

  return (
    <div className="fixed inset-0 z-50 bg-black/30">
      <button
        aria-label="Close task details"
        className="absolute inset-0 size-full cursor-default"
        onClick={close}
        type="button"
      />
      <section
        aria-labelledby="task-detail-title"
        aria-modal="true"
        className="absolute inset-y-0 right-0 m-2 flex w-[calc(100%-1rem)] flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-black/20 sm:w-1/2"
        role="dialog"
      >
        <header className="flex items-start justify-between gap-4  px-6 py-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0 flex gap-5">
              <h2
                className="wrap-break-word p-2 text-lg font-semibold leading-snug text-black"
                id="task-detail-title"
              >
                {task.title}
              </h2>
              <NextLink
                href={`/projects/${projectUuid}/${task.boardId}/task/${task.id}`}
                className="rounded-lg border border-black bg-black px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Enter
              </NextLink>
              <button
                type="button"
                aria-label={isPinned ? "Unpin quick task" : "Pin as quick task"}
                aria-pressed={isPinned}
                disabled={isPending}
                onClick={toggleQuickTask}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 ${isPinned ? "border-black bg-black text-white hover:bg-slate-800" : "border-slate-300 bg-white text-slate-700 hover:border-black hover:text-black"}`}
              >
                <Bookmark size={16} fill={isPinned ? "currentColor" : "none"} />
                {isPinned ? "Pinned" : "Quick task"}
              </button>
            </div>
          </div>
          <button
            aria-label="Close"
            className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            onClick={close}
            type="button"
          >
            <X aria-hidden="true" size={19} />
          </button>
        </header>

        <div className="grid gap-y-6 pl-10 pr-10">
          <section className="w-full">
            <div className="flex items-center w-full">
              <div className="w-1/3  justify-items-center p-1 text-sm">
                <div className="flex gap-2 p-1">
                  <Hourglass
                    aria-hidden="true"
                    className="shrink-0 text-slate-400 animate-rotate-repeat"
                    size={17}
                  />
                  <p className="text-xs font-medium text-slate-500">
                    Count Down
                  </p>
                </div>
                <div>
                  {task.createdAt && task.createdAt && task.dueDate ? (
                    <div className="text-center mt-1 text-sm font-medium text-slate-800">
                      {Math.ceil(
                        (new Date(task.dueDate).getTime() -
                          new Date(task.createdAt).getTime()) /
                          (1000 * 60 * 60 * 24),
                      )}{" "}
                      days
                    </div>
                  ) : (
                    "- day"
                  )}
                </div>
              </div>
              <div className="w-1/3 justify-items-center">
                <div className="flex gap-2 p-1">
                  <CalendarDays
                    aria-hidden="true"
                    className="shrink-0 text-slate-400"
                    size={17}
                  />
                  <p className="text-xs font-medium text-slate-500">Created</p>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {createdAt ?? "Unknown date"}
                </p>
              </div>
              <div className="w-1/3 justify-items-center">
                <div className="flex gap-2 p-1">
                  <Clock3
                    aria-hidden="true"
                    className="shrink-0 text-slate-400"
                    size={17}
                  />
                  <p className="text-xs font-medium text-slate-500">Due date</p>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {dueDate ?? "No due date"}
                </p>
              </div>
            </div>
          </section>

          <div className="w-full border-t border-slate-200"></div>

          <Prototype task={task} stage={stage} />

          <div>
            <p className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-700">
              {task.description?.trim() || "No description has been added."}
            </p>
          </div>

          <div>
            <header className="flex text-xs font-semibold gap-2 items-center text-slate-500">
              <Paperclip size={17} />
              <span>Attachment</span>
            </header>
            <div className="h-15 w-full content-center mt-2 p-2">
              <div className="flex size-13 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700">
                <Plus size={18} />
              </div>
            </div>
          </div>

          <section className="pb-6 text-xs font-semibold text-slate-500">
            <div className="flex gap-2 w-full border-b pb-2">
              <MessageCircle size={17} />
              <span>Comments ({comments.length})</span>
            </div>
            <div className="max-h-64 space-y-3 overflow-y-auto py-3" aria-live="polite">
              {commentsLoading ? <p>Loading comments…</p> : null}
              {!commentsLoading && comments.length === 0 ? <p className="py-2 text-center font-normal">No comments yet.</p> : null}
              {comments.map((comment) => (
                <article key={comment.id} className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-start gap-2">
                    {comment.user?.avatar ? (
                      <img
                        src={comment.user.avatar}
                        alt=""
                        className="size-8 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold uppercase text-slate-600">
                        {(comment.user?.name?.trim().charAt(0) || "U")}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="mb-1 font-semibold text-slate-700">{comment.user?.name ?? "User"}</p>
                        {comment.canEdit ? (
                          <div className="flex shrink-0 gap-1">
                            <button type="button" aria-label="Edit comment" onClick={() => { setEditingCommentId(comment.id); setEditingCommentText(comment.content); }} className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900">
                              <Pencil size={14} />
                            </button>
                            <button type="button" aria-label="Delete comment" onClick={() => void removeComment(comment.id)} className="rounded p-1 text-slate-500 hover:bg-red-100 hover:text-red-700">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ) : null}
                      </div>
                      {editingCommentId === comment.id ? (
                        <div className="space-y-2">
                          <textarea value={editingCommentText} onChange={(event) => setEditingCommentText(event.target.value)} rows={2} maxLength={5000} className="w-full resize-y rounded border border-slate-300 p-2 font-normal text-slate-800" />
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditingCommentId(null)} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-200">Cancel</button>
                            <button type="button" disabled={!editingCommentText.trim()} onClick={() => void saveCommentEdit(comment.id)} className="rounded bg-black px-2 py-1 text-white disabled:opacity-50">Save</button>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap break-words font-normal text-slate-700">{comment.content}</p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {commentError ? <p role="alert" className="mb-2 text-red-600">{commentError}</p> : null}
            <form onSubmit={submitComment} className="flex items-end gap-2">
              <label className="sr-only" htmlFor="task-comment">Write a comment</label>
              <textarea id="task-comment" value={commentText} onChange={(event) => setCommentText(event.target.value)} rows={2} maxLength={5000} placeholder="Write a comment…" className="min-w-0 flex-1 resize-y rounded-lg border border-slate-300 p-2 text-sm font-normal text-slate-800 outline-none focus:border-black" />
              <button type="submit" disabled={!commentText.trim() || commentSending} className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">{commentSending ? "Sending…" : "Send"}</button>
            </form>
          </section>
        </div>
      </section>
    </div>
  );
};

export default DetailTask;
