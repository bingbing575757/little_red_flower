"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="card p-6 text-center">
      <p className="mb-4">页面出了点小问题</p>
      <button className="btn" onClick={reset}>重试</button>
    </div>
  );
}
