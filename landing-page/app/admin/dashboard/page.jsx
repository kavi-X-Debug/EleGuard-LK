"use client";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import {
    Activity, AlertTriangle, BarChart2,
    Bell, CheckCircle, Radio, Settings,
    Shield, Users
} from "lucide-react";

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, accent }) {
    const color = accent ?? "#81C784";
    return (
        <div style={{
            background:   "rgba(27,35,30,0.9)",
            border:       `1px solid ${color}22`,
            borderRadius: "16px",
            padding:      "24px",
            display:      "flex",
            alignItems:   "center",
            gap:          "16px",
        }}>
            <div style={{
                width: 48, height: 48, borderRadius: "12px",
                display: "flex", alignItems: "center", justifyContent: "center",
                background: `${color}20`, flexShrink: 0,
            }}>
                <Icon size={22} style={{ color }} />
            </div>
            <div>
                <p style={{ margin: 0, fontSize: "28px", fontWeight: 700, color: "#E8F5E9", lineHeight: 1 }}>{value}</p>
                <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#5F6B63" }}>{label}</p>
            </div>
        </div>
    );
}

// ── User row ──────────────────────────────────────────────────────────────────
function UserRow({ name, region, status, sensors }) {
    const statusColor = status === "Active" ? "#81C784" : "#FFB74D";
    return (
        <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr auto auto",
            alignItems: "center",
            gap: "12px",
            padding: "12px 16px",
            borderRadius: "10px",
            background: "rgba(15,20,18,0.4)",
            border: "1px solid rgba(129,199,132,0.08)",
        }}>
            <span style={{ fontSize: "14px", color: "#A5D6A7", fontWeight: 500 }}>{name}</span>
            <span style={{ fontSize: "13px", color: "#5F6B63" }}>{region}</span>
            <span style={{ fontSize: "12px", fontWeight: 600, color: statusColor }}>{status}</span>
            <span style={{
                padding: "2px 10px", borderRadius: "20px",
                fontSize: "11px", fontWeight: 700,
                background: "rgba(129,199,132,0.1)", color: "#81C784",
            }}>{sensors} sensors</span>
        </div>
    );
}

// ── System health row ─────────────────────────────────────────────────────────
function HealthRow({ label, value, pct, color }) {
    return (
        <div style={{ marginBottom: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ fontSize: "13px", color: "#A5D6A7" }}>{label}</span>
                <span style={{ fontSize: "13px", fontWeight: 600, color: color ?? "#81C784" }}>{value}</span>
            </div>
            <div style={{ height: "6px", borderRadius: "3px", background: "rgba(255,255,255,0.06)" }}>
                <div style={{
                    height: "100%", borderRadius: "3px",
                    width: `${pct}%`,
                    background: color ?? "#81C784",
                    transition: "width 0.6s ease",
                }} />
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function AdminDashboardPage() {
    const { user, logout } = useAuth();
    const router           = useRouter();

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

            {/* ── Admin welcome banner ── */}
            <div style={{
                background:   "linear-gradient(135deg, rgba(33,33,84,0.6) 0%, rgba(27,35,30,0.9) 100%)",
                border:       "1px solid rgba(103,126,234,0.3)",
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
                        <Shield size={20} style={{ color: "#7986CB" }} />
                        <span style={{
                            background:   "rgba(103,126,234,0.15)",
                            color:        "#7986CB",
                            fontSize:     "11px",
                            fontWeight:   700,
                            padding:      "3px 10px",
                            borderRadius: "20px",
                            letterSpacing:"0.05em",
                        }}>⚡ ADMIN CONTROL PANEL</span>
                    </div>
                    <h2 style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: "#E8F5E9" }}>
                        Admin: {user?.name ?? "Administrator"} 🛡️
                    </h2>
                    <p style={{ margin: "6px 0 0", color: "#5F6B63", fontSize: "14px" }}>
                        Full system oversight · Manage users, sensors, and alerts across all regions.
                    </p>
                </div>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                    <button
                        id="admin-settings-btn"
                        style={{
                            padding: "10px 22px", borderRadius: "10px",
                            border: "1px solid rgba(103,126,234,0.4)",
                            background: "rgba(103,126,234,0.1)",
                            color: "#7986CB", cursor: "pointer",
                            fontSize: "14px", fontWeight: 600,
                            display: "flex", alignItems: "center", gap: "6px",
                        }}
                    >
                        <Settings size={16} /> Settings
                    </button>
                    <button
                        id="admin-logout-btn"
                        onClick={handleLogout}
                        style={{
                            padding: "10px 22px", borderRadius: "10px",
                            border: "1px solid rgba(239,83,80,0.4)",
                            background: "rgba(239,83,80,0.1)",
                            color: "#EF5350", cursor: "pointer",
                            fontSize: "14px", fontWeight: 600,
                        }}
                    >
                        Sign Out
                    </button>
                </div>
            </div>

            {/* ── Stats grid ── */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "16px",
            }}>
                <StatCard icon={Users}         label="Registered Farmers" value="854"  accent="#81C784" />
                <StatCard icon={Radio}         label="Total Sensors"      value="1,204" accent="#81C784" />
                <StatCard icon={AlertTriangle} label="Alerts Today"       value="17"   accent="#EF5350" />
                <StatCard icon={CheckCircle}   label="Resolved Today"     value="14"   accent="#FFB74D" />
            </div>

            {/* ── Farmers + System health side by side ── */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "20px",
            }}>
                {/* Farmers list */}
                <div style={{
                    background: "rgba(27,35,30,0.9)",
                    border: "1px solid rgba(129,199,132,0.12)",
                    borderRadius: "16px",
                    padding: "24px",
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                        <Users size={18} style={{ color: "#81C784" }} />
                        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "#E8F5E9" }}>
                            Recent Farmers
                        </h3>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <UserRow name="Janaka T."  region="Matara"    status="Active"   sensors={4} />
                        <UserRow name="Kamal P."   region="Walapane"  status="Active"   sensors={6} />
                        <UserRow name="Nimal S."   region="Kandy"     status="Inactive" sensors={2} />
                        <UserRow name="Saman R."   region="Ratnapura" status="Active"   sensors={8} />
                        <UserRow name="Priya M."   region="Galle"     status="Active"   sensors={3} />
                    </div>
                </div>

                {/* System health */}
                <div style={{
                    background: "rgba(27,35,30,0.9)",
                    border: "1px solid rgba(129,199,132,0.12)",
                    borderRadius: "16px",
                    padding: "24px",
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                        <BarChart2 size={18} style={{ color: "#81C784" }} />
                        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "#E8F5E9" }}>
                            System Health
                        </h3>
                    </div>
                    <HealthRow label="Sensor Network Uptime" value="99.8%"  pct={99.8} color="#81C784" />
                    <HealthRow label="API Response Time"     value="Good"   pct={88}   color="#81C784" />
                    <HealthRow label="Alert Delivery Rate"   value="98.2%"  pct={98.2} color="#FFB74D" />
                    <HealthRow label="Model Accuracy"        value="99.1%"  pct={99.1} color="#81C784" />
                    <HealthRow label="Failed Sensors"        value="2 / 1204" pct={0.2} color="#EF5350" />
                </div>
            </div>

            {/* ── Live activity feed ── */}
            <div style={{
                background: "rgba(27,35,30,0.9)",
                border: "1px solid rgba(129,199,132,0.12)",
                borderRadius: "16px",
                padding: "24px",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                    <Activity size={18} style={{ color: "#81C784" }} />
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "#E8F5E9" }}>
                        Live System Feed
                    </h3>
                    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "6px" }}>
                        <div style={{
                            width: 8, height: 8, borderRadius: "50%",
                            background: "#81C784",
                        }} />
                        <span style={{ fontSize: "12px", color: "#81C784", fontWeight: 600 }}>LIVE</span>
                    </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {[
                        { msg: "S1 (Matara) triggered HIGH alert — elephant motion detected",  time: "2 min ago",  color: "#EF5350" },
                        { msg: "Farmer Kamal P. logged in from Walapane",                     time: "5 min ago",  color: "#81C784" },
                        { msg: "S6 (Kandy) MEDIUM alert auto-resolved after 8 minutes",       time: "12 min ago", color: "#FFB74D" },
                        { msg: "New farmer registered: Priya M. (Galle, 3 sensors)",          time: "34 min ago", color: "#81C784" },
                        { msg: "Backend health check passed — all services operational",       time: "1 hr ago",   color: "#81C784" },
                    ].map((item, i) => (
                        <div key={i} style={{
                            display: "flex", alignItems: "center", gap: "12px",
                            padding: "10px 14px", borderRadius: "8px",
                            background: "rgba(15,20,18,0.4)",
                            border: "1px solid rgba(129,199,132,0.06)",
                        }}>
                            <div style={{ width: 6, height: 6, borderRadius: "50%", background: item.color, flexShrink: 0 }} />
                            <span style={{ flex: 1, fontSize: "13px", color: "#A5D6A7" }}>{item.msg}</span>
                            <span style={{ fontSize: "12px", color: "#5F6B63", whiteSpace: "nowrap" }}>{item.time}</span>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}
