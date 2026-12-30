export default function LoadingSpinner() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "64px 0", gap: 14 }}>
      <div style={{
        width: 28, height: 28, borderRadius: "50%",
        border: "2px solid var(--line)",
        borderTopColor: "var(--accent)",
        animation: "spin .7s linear infinite",
      }} />
      <span style={{ fontSize: 12, color: "var(--secondary)" }}>Loading...</span>
    </div>
  );
}
