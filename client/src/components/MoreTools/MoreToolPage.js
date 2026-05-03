import React, { Suspense, lazy } from "react";
import { useParams } from "react-router-dom";

const BhoomiPage = lazy(() => import("./BhoomiPage"));
const IndraPage = lazy(() => import("./IndraPage"));
const JankiPage = lazy(() => import("./JankiPage"));

const LABELS = {
  janki: "JANKI",
  bhoomi: "BHOOMI",
  indra: "INDRA",
};

function MoreToolFallback() {
  return (
    <div className="more-tool-fallback container" style={{ marginTop: "100px" }}>
      <p>Loading…</p>
    </div>
  );
}

export default function MoreToolPage() {
  const { slug } = useParams();
  const key = String(slug || "").toLowerCase();

  if (key === "bhoomi") {
    return (
      <Suspense fallback={<MoreToolFallback />}>
        <BhoomiPage />
      </Suspense>
    );
  }

  if (key === "indra") {
    return (
      <Suspense fallback={<MoreToolFallback />}>
        <IndraPage />
      </Suspense>
    );
  }

  if (key === "janki") {
    return (
      <Suspense fallback={<MoreToolFallback />}>
        <JankiPage />
      </Suspense>
    );
  }

  const label = LABELS[key] ?? String(slug || "").toUpperCase();

  return (
    <div className="container" style={{ marginTop: "100px", paddingBottom: "2rem" }}>
      <h1>{label}</h1>
      <p>Content for this tool will appear here.</p>
    </div>
  );
}
