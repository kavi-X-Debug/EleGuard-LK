"use client";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import {
    Activity, AlertTriangle, Bell, CheckCircle,
    MapPin, Radio, Shield, TrendingUp
} from "lucide-react";

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, bg }) {
    return (
        <div
            style={{
                background:   bg   ?? "rgba(27,35,30,0.9)",
                border:       "1px solid rgba(129,199,132,0.12)",
                borderRadius: "16px",
                padding:      "24px",
                display:      "flex",
                alignItems:   "center",
                gap:          "16px",
            }}
        >
            <div
                style={{
                    width:        "48px",
                    height:       "48px",
                    borderRadius: "12px",
                    display:      "flex",
                    alignItems:   "center",
                    justifyContent: "center",
                    background:   color ?? "rgba(129,199,132,0.15)",
                    flexShrink:   0,
                }}
            >
                <Icon size={22} style={{ color: "#81C784" }} />
            </div>
            <div>
                <p style={{ margin: 0, fontSize: "28px", fontWeight: 700, color: "#E8F5E9", lineHeight: 1 }}>{value}</p>
                <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#5F6B63" }}>{label}</p>
            </div>
        </div>
    );
}

// ── Alert row ─────────────────────────────────────────────────────────────────
function AlertRow({ sensor, level, time, resolved }) {
    const colors = {
        HIGH:     { bg: "rgba(239,83,80,0.12)",  text: "#EF5350" },
        MEDIUM:   { bg: "rgba(255,183,77,0.12)", text: "#FFB74D" },
        LOW:      { bg: "rgba(129,199,132,0.12)",text: "#81C784" },
        CRITICAL: { bg: "rgba(239,83,80,0.2)",   text: "#EF5350" },
    };
    const c = colors[level] ?? colors.LOW;
    return (
        <div style={{
            display:        "flex",
            alignItems:     "center",
            gap:            "12px",
            padding:        "12px 16px",
            borderRadius:   "10px",
            background:     "rgba(15,20,18,0.4)",
            border:         "1px solid rgba(129,199,132,0.08)",
        }}>
            <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: resolved ? "#81C784" : c.text, flexShrink: 0,
            }} />
            <span style={{ flex: 1, fontSize: "14px", color: "#A5D6A7", fontWeight: 500 }}>
                Sensor {sensor}
            </span>
            <span style={{
                padding:      "2px 10px",
                borderRadius: "20px",
                fontSize:     "11px",
                fontWeight:   700,
                background:   c.bg,
                color:        c.text,
            }}>{level}</span>
            <span style={{ fontSize: "12px", color: "#5F6B63", whiteSpace: "nowrap" }}>{time}</span>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function UserDashboardPage() {
    const { user, logout } = useAuth();
    const router           = useRouter();

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

            {/* ── Welcome banner ── */}
            <div style={{
                background:   "linear-gradient(135deg, rgba(46,125,50,0.3) 0%, rgba(27,35,30,0.9) 100%)",
                border:       "1px solid rgba(129,199,132,0.2)",
                borderRadius: "20px",
                padding:      "28px 32px",
                display:      "flex",
                alignItems:   "center",
                justifyContent: "space-between",
                flexWrap:     "wrap",
                gap:          "16px",
            }}>
                <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                        <Shield size={20} style={{ color: "#81C784" }} />
                        <span style={{
                            background:   "rgba(129,199,132,0.15)",
                            color:        "#81C784",
                            fontSize:     "11px",
                            fontWeight:   700,
                            padding:      "3px 10px",
                            borderRadius: "20px",
                            letterSpacing:"0.05em",
                        }}>USER DASHBOARD</span>
                    </div>
                    <h2 style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: "#E8F5E9" }}>
                        Welcome back, {user?.name ?? "Farmer"} 👋
                    </h2>
                    <p style={{ margin: "6px 0 0", color: "#5F6B63", fontSize: "14px" }}>
                        Your farm protection system is active and monitoring in real-time.
                    </p>
                </div>
                <button
                    id="user-logout-btn"
                    onClick={handleLogout}
                    style={{
                        padding:      "10px 22px",
                        borderRadius: "10px",
                        border:       "1px solid rgba(239,83,80,0.4)",
                        background:   "rgba(239,83,80,0.1)",
                        color:        "#EF5350",
                        cursor:       "pointer",
                        fontSize:     "14px",
                        fontWeight:   600,
                        transition:   "all 0.2s",
                    }}
                >
                    Sign Out
                </button>
            </div>

            {/* ── Stats grid ── */}
            <div style={{
                display:             "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap:                 "16px",
            }}>
                <StatCard icon={Radio}         label="Active Sensors"   value="14" />
                <StatCard icon={AlertTriangle} label="Alerts Today"     value="3"  color="rgba(239,83,80,0.15)" />
                <StatCard icon={CheckCircle}   label="System Uptime"    value="99.8%" />
                <StatCard icon={TrendingUp}    label="Detection Rate"   value="99%" />
            </div>

            {/* ── Recent alerts ── */}
            <div style={{
                background:   "rgba(27,35,30,0.9)",
                border:       "1px solid rgba(129,199,132,0.12)",
                borderRadius: "16px",
                padding:      "24px",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                    <Bell size={18} style={{ color: "#81C784" }} />
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "#E8F5E9" }}>
                        Recent Alerts
                    </h3>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <AlertRow sensor="S1"  level="HIGH"   time="2 min ago"  resolved={false} />
                    <AlertRow sensor="S6"  level="MEDIUM" time="18 min ago" resolved={false} />
                    <AlertRow sensor="S14" level="LOW"    time="1 hr ago"   resolved={true}  />
                    <AlertRow sensor="S9"  level="HIGH"   time="3 hr ago"   resolved={true}  />
                </div>
            </div>

            {/* ── Farm status ── */}
            <div style={{
                background:   "rgba(27,35,30,0.9)",
                border:       "1px solid rgba(129,199,132,0.12)",
                borderRadius: "16px",
                padding:      "24px",
                display:      "flex",
                alignItems:   "center",
                gap:          "16px",
            }}>
                <Activity size={20} style={{ color: "#81C784" }} />
                <div>
                    <p style={{ margin: 0, fontWeight: 600, color: "#E8F5E9" }}>All perimeter sensors online</p>
                    <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#5F6B63" }}>
                        Last checked: just now · Next scheduled check in 5 min
                    </p>
                </div>
                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "6px" }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#81C784",
                        boxShadow: "0 0 8px #81C784", animation: "pulse 2s infinite" }} />
                    <span style={{ fontSize: "13px", color: "#81C784", fontWeight: 600 }}>LIVE</span>
                </div>
            </div>

        </div>
    );
}
