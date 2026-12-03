'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Check } from 'lucide-react';
import { io, type Socket } from 'socket.io-client';

type Cursor = { userId: string; name: string; x: number; y: number };
type Point = { x: number; y: number };
type DrawItem = {
    id: string;
    userId?: string;
    type: 'pen' | 'rect';
    color: string;
    width: number;
    points?: Point[];
    x?: number;
    y?: number;
    w?: number;
    h?: number;
};
type DrawTool = 'pen' | 'rect';
type ConnectionState = 'connecting' | 'success' | 'error' | 'hidden';

export default function TaskRealtime({ taskId }: { taskId: string }) {
    const areaRef = useRef<HTMLDivElement>(null);
    const socketRef = useRef<Socket | null>(null);
    const pendingPositionRef = useRef<{ x: number; y: number } | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const successTimerRef = useRef<number | null>(null);
    const drawingRef = useRef<DrawItem | null>(null);
    const drawingOriginRef = useRef<Point | null>(null);
    const lastPreviewSentAtRef = useRef(0);
    const [cursors, setCursors] = useState<Cursor[]>([]);
    const [drawings, setDrawings] = useState<DrawItem[]>([]);
    const [remotePreviews, setRemotePreviews] = useState<Record<string, DrawItem>>({});
    const [drawTool, setDrawTool] = useState<DrawTool>('pen');
    const [drawColor, setDrawColor] = useState('#2563eb');
    const [previewDrawing, setPreviewDrawing] = useState<DrawItem | null>(null);
    const [connectionState, setConnectionState] = useState<ConnectionState>('connecting');

    useEffect(() => {
        const endpoint = new URL(
            process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:3001/connect1'
        );
        endpoint.pathname = '/connect2';
        const socket = io(endpoint.toString(), {
            autoConnect: false,
            auth: (callback) => {
                void fetch('/api/socket/token', { cache: 'no-store' })
                    .then(async (response) => {
                        if (!response.ok)
                            throw new Error(`Socket token request failed: ${response.status}`);
                        const payload: { token?: unknown } = await response.json();
                        if (typeof payload.token !== 'string')
                            throw new Error('Invalid socket token response.');
                        callback({ token: payload.token });
                    })
                    .catch((error: unknown) => {
                        console.error('Unable to obtain task socket token:', error);
                        callback({});
                    });
            },
        });
        socketRef.current = socket;

        const onConnect = () => {
            if (successTimerRef.current !== null) {
                window.clearTimeout(successTimerRef.current);
                successTimerRef.current = null;
            }
            setConnectionState('connecting');
            setDrawings([]);
            setRemotePreviews({});
            socket.emit('task:join', taskId);
        };
        const onJoined = () => {
            setConnectionState('success');
            successTimerRef.current = window.setTimeout(() => {
                setConnectionState('hidden');
                successTimerRef.current = null;
            }, 1500);
        };
        const onTaskError = () => {
            if (successTimerRef.current !== null) {
                window.clearTimeout(successTimerRef.current);
                successTimerRef.current = null;
            }
            setConnectionState('error');
        };
        const onConnectError = (error: Error) => {
            console.error('Task realtime connection failed:', error.message);
            onTaskError();
        };
        const onSnapshot = (snapshot: Cursor[]) => setCursors(snapshot);
        const onDrawingSnapshot = (snapshot: DrawItem[]) =>
            setDrawings((current) => {
                const byId = new Map(current.map((item) => [item.id, item]));
                for (const item of snapshot) byId.set(item.id, item);
                return [...byId.values()];
            });
        const onDrawingAdd = (item: DrawItem) => {
            setRemotePreviews((current) => {
                const next = { ...current };
                delete next[item.id];
                return next;
            });
            setDrawings((current) =>
                current.some((drawing) => drawing.id === item.id) ? current : [...current, item]
            );
        };
        const onDrawingPreview = (item: DrawItem) =>
            setRemotePreviews((current) => ({ ...current, [item.id]: item }));
        const onDrawingPreviewClear = ({ id }: { id: string }) =>
            setRemotePreviews((current) => {
                const next = { ...current };
                delete next[id];
                return next;
            });
        const onDrawingClear = () => {
            setDrawings([]);
            setRemotePreviews({});
        };
        const onUpdate = (cursor: Cursor) =>
            setCursors((current) => [
                ...current.filter((item) => item.userId !== cursor.userId),
                cursor,
            ]);
        const onLeft = ({ userId }: { userId?: string }) =>
            setCursors((current) => current.filter((item) => item.userId !== userId));

        socket.on('connect', onConnect);
        socket.on('connect_error', onConnectError);
        socket.on('task:joined', onJoined);
        socket.on('task:error', onTaskError);
        socket.on('task:cursor:snapshot', onSnapshot);
        socket.on('task:cursor:update', onUpdate);
        socket.on('task:cursor:left', onLeft);
        socket.on('task:drawing:snapshot', onDrawingSnapshot);
        socket.on('task:drawing:add', onDrawingAdd);
        socket.on('task:drawing:preview', onDrawingPreview);
        socket.on('task:drawing:preview:clear', onDrawingPreviewClear);
        socket.on('task:drawing:clear', onDrawingClear);
        socket.connect();

        return () => {
            socket.emit('task:leave');
            socket.off('connect', onConnect);
            socket.off('connect_error', onConnectError);
            socket.off('task:joined', onJoined);
            socket.off('task:error', onTaskError);
            socket.off('task:cursor:snapshot', onSnapshot);
            socket.off('task:cursor:update', onUpdate);
            socket.off('task:cursor:left', onLeft);
            socket.off('task:drawing:snapshot', onDrawingSnapshot);
            socket.off('task:drawing:add', onDrawingAdd);
            socket.off('task:drawing:preview', onDrawingPreview);
            socket.off('task:drawing:preview:clear', onDrawingPreviewClear);
            socket.off('task:drawing:clear', onDrawingClear);
            if (successTimerRef.current !== null) window.clearTimeout(successTimerRef.current);
            if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current);
            socket.disconnect();
            socketRef.current = null;
        };
    }, [taskId]);

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const bounds = areaRef.current?.getBoundingClientRect();
        if (!bounds || bounds.width === 0 || bounds.height === 0) return;
        const point = {
            x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
            y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
        };
        pendingPositionRef.current = point;
        const drawing = drawingRef.current;
        if (drawing) {
            const origin = drawingOriginRef.current ?? point;
            const updated: DrawItem =
                drawing.type === 'pen'
                    ? {
                          ...drawing,
                          points:
                              (drawing.points?.length ?? 0) < 500
                                  ? [...(drawing.points ?? []), point]
                                  : [...(drawing.points ?? []).slice(0, 499), point],
                      }
                    : {
                          ...drawing,
                          x: Math.min(origin.x, point.x),
                          y: Math.min(origin.y, point.y),
                          w: Math.abs(point.x - origin.x),
                          h: Math.abs(point.y - origin.y),
                      };
            drawingRef.current = updated;
            setPreviewDrawing(updated);
        }
        if (animationFrameRef.current !== null) return;
        animationFrameRef.current = requestAnimationFrame(() => {
            animationFrameRef.current = null;
            if (pendingPositionRef.current) {
                socketRef.current?.emit('task:cursor:move', pendingPositionRef.current);
            }
            if (drawingRef.current) {
                const now = Date.now();
                if (now - lastPreviewSentAtRef.current >= 80) {
                    socketRef.current?.emit('task:drawing:preview', drawingRef.current);
                    lastPreviewSentAtRef.current = now;
                }
            }
        });
    };

    const getPoint = (event: PointerEvent<HTMLDivElement>): Point | null => {
        const bounds = areaRef.current?.getBoundingClientRect();
        if (!bounds || bounds.width === 0 || bounds.height === 0) return null;
        return {
            x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
            y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
        };
    };

    const handleDrawStart = (event: PointerEvent<HTMLDivElement>) => {
        if ((event.target as HTMLElement).closest('[data-drawing-toolbar]')) return;
        const point = getPoint(event);
        if (!point) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const item: DrawItem =
            drawTool === 'pen'
                ? {
                      id: crypto.randomUUID(),
                      type: 'pen',
                      color: drawColor,
                      width: 0.003,
                      points: [point],
                  }
                : {
                      id: crypto.randomUUID(),
                      type: 'rect',
                      color: drawColor,
                      width: 0.003,
                      x: point.x,
                      y: point.y,
                      w: 0,
                      h: 0,
                  };
        drawingRef.current = item;
        drawingOriginRef.current = point;
        setPreviewDrawing(item);
    };

    const handleDrawEnd = (event: PointerEvent<HTMLDivElement>) => {
        const drawing = drawingRef.current;
        if (!drawing) return;
        const point = getPoint(event);
        const origin = drawingOriginRef.current;
        let completed = drawing;
        if (drawing.type === 'rect' && point && origin) {
            completed = {
                ...drawing,
                x: Math.min(origin.x, point.x),
                y: Math.min(origin.y, point.y),
                w: Math.abs(point.x - origin.x),
                h: Math.abs(point.y - origin.y),
            };
        }
        drawingRef.current = null;
        drawingOriginRef.current = null;
        setPreviewDrawing(null);
        if (
            completed.type === 'pen'
                ? (completed.points?.length ?? 0) < 2
                : !completed.w || !completed.h
        ) {
            socketRef.current?.emit('task:drawing:preview:clear', { id: completed.id });
            return;
        }
        socketRef.current?.emit('task:drawing:add', completed);
    };

    const renderDrawing = (item: DrawItem) => {
        if (item.type === 'rect') {
            return (
                <rect
                    key={item.id}
                    x={item.x}
                    y={item.y}
                    width={item.w}
                    height={item.h}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={item.width}
                />
            );
        }
        const points = item.points ?? [];
        if (points.length === 0) return null;
        return (
            <polyline
                key={item.id}
                points={points.map((point) => `${point.x},${point.y}`).join(' ')}
                fill="none"
                stroke={item.color}
                strokeWidth={item.width}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        );
    };

    return (
        <main
            ref={areaRef}
            onPointerMove={handlePointerMove}
            onPointerDown={handleDrawStart}
            onPointerUp={handleDrawEnd}
            onPointerCancel={handleDrawEnd}
            className="relative min-h-screen overflow-hidden bg-slate-50"
        >
            <div className="relative z-20 flex items-start justify-between gap-4 p-8">
                <div>
                    <h1 className="text-xl font-semibold text-slate-900">Task {taskId}</h1>
                </div>
                <div
                    data-drawing-toolbar
                    className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
                >
                    <button
                        type="button"
                        onClick={() => setDrawTool('pen')}
                        aria-pressed={drawTool === 'pen'}
                        className={`rounded-lg px-3 py-2 text-sm ${drawTool === 'pen' ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                    >
                        Pen
                    </button>
                    <button
                        type="button"
                        onClick={() => setDrawTool('rect')}
                        aria-pressed={drawTool === 'rect'}
                        className={`rounded-lg px-3 py-2 text-sm ${drawTool === 'rect' ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                    >
                        Rectangle
                    </button>
                    <label className="flex items-center gap-2 px-2 text-xs text-slate-600">
                        Color
                        <input
                            aria-label="Drawing color"
                            type="color"
                            value={drawColor}
                            onChange={(event) => setDrawColor(event.target.value)}
                            className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0"
                        />
                    </label>
                    <button
                        type="button"
                        onClick={() => socketRef.current?.emit('task:drawing:clear')}
                        className="rounded-lg px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"
                    >
                        Clear canvas
                    </button>
                </div>
                {connectionState !== 'hidden' && (
                    <div
                        className={`max-w-sm rounded-lg border px-3 py-2 text-right text-xs shadow-sm ${
                            connectionState === 'success'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : connectionState === 'error'
                                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                                  : 'border-slate-200 bg-white text-slate-600'
                        }`}
                        role="status"
                        aria-live="polite"
                    >
                        {connectionState === 'connecting' && 'Connecting to task…'}
                        {connectionState === 'success' && (
                            <span className="inline-flex items-center gap-1.5">
                                <Check aria-hidden="true" size={14} strokeWidth={3} />
                                Connected
                            </span>
                        )}
                        {connectionState === 'error' &&
                            'Connection error. Check your connection and access, then try again.'}
                    </div>
                )}
            </div>
            <svg
                aria-hidden="true"
                viewBox="0 0 1 1"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
            >
                {drawings.map(renderDrawing)}
                {Object.values(remotePreviews).map(renderDrawing)}
                {previewDrawing && renderDrawing(previewDrawing)}
            </svg>
            {cursors.map((cursor) => (
                <div
                    key={cursor.userId}
                    className="pointer-events-none absolute z-10"
                    style={{ left: `${cursor.x * 100}%`, top: `${cursor.y * 100}%` }}
                >
                    <svg
                        aria-hidden="true"
                        width="18"
                        height="22"
                        viewBox="0 0 18 22"
                        className="-translate-x-1 -translate-y-1 drop-shadow"
                    >
                        <path
                            d="M1 1v17l4.5-4.5L9 21l3-1.5-3.5-7H16L1 1Z"
                            fill="#111111"
                            stroke="white"
                            strokeWidth="1.5"
                        />
                    </svg>
                    <span className="ml-3 rounded-md bg-black px-2 py-1 text-xs font-medium text-white shadow">
                        {cursor.name}
                    </span>
                </div>
            ))}
        </main>
    );
}
