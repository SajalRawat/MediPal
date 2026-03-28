"use client";

import { useState, useMemo, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Users, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Mock family data
const familyMembers = [
  { id: "self", name: "You", relation: "Self", initials: "YO", topParams: [
    { name: "Haemoglobin", value: "13.1", status: "normal" },
    { name: "Vitamin D", value: "32", status: "normal" },
    { name: "TSH", value: "5.8", status: "high" },
  ]},
  { id: "father", name: "Papa", relation: "Father", initials: "PK", topParams: [
    { name: "Blood Sugar", value: "145", status: "high" },
    { name: "Vitamin D", value: "15", status: "low" },
    { name: "Cholesterol", value: "220", status: "high" },
  ]},
  { id: "mother", name: "Mummy", relation: "Mother", initials: "SK", topParams: [
    { name: "Haemoglobin", value: "10.2", status: "low" },
    { name: "Vitamin D", value: "12", status: "low" },
    { name: "TSH", value: "3.2", status: "normal" },
  ]},
  { id: "sister", name: "Priya", relation: "Sister", initials: "PR", topParams: [
    { name: "Vitamin D", value: "18", status: "low" },
    { name: "B12", value: "220", status: "normal" },
    { name: "Iron", value: "45", status: "low" },
  ]},
];

// Shared alerts
const familyAlerts = [
  "3 family members show low Vitamin D — you may also be at risk.",
];

function FamilyNode({ data }: { data: { member: typeof familyMembers[0]; onSelect: (id: string) => void } }) {
  const member = data.member;
  const isSelf = member.id === "self";

  return (
    <button
      onClick={() => data.onSelect(member.id)}
      className={cn(
        "flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all hover:scale-105 cursor-pointer bg-white shadow-lg",
        isSelf ? "border-primary w-28" : "border-border w-24 hover:border-primary"
      )}
    >
      <div
        className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-sm",
          isSelf ? "bg-gradient-to-br from-primary to-accent" : "bg-gradient-to-br from-slate-400 to-slate-500"
        )}
      >
        {member.initials}
      </div>
      <div className="text-center">
        <p className="text-xs font-semibold text-slate-800">{member.name}</p>
        <p className="text-[10px] text-slate-500">{member.relation}</p>
      </div>
    </button>
  );
}

const nodeTypes = { familyNode: FamilyNode };

export default function FamilyPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  // Arrange nodes in a circle using trigonometry as specified in the guide
  const { nodes, edges } = useMemo(() => {
    const centerX = 300;
    const centerY = 200;
    const radius = 180;

    const others = familyMembers.filter((m) => m.id !== "self");
    const angleStep = (2 * Math.PI) / others.length;

    const n: Node[] = [
      {
        id: "self",
        type: "familyNode",
        position: { x: centerX - 56, y: centerY - 40 },
        data: { member: familyMembers[0], onSelect: handleSelect },
      },
      ...others.map((member, i) => ({
        id: member.id,
        type: "familyNode" as const,
        position: {
          x: centerX + Math.cos(angleStep * i - Math.PI / 2) * radius - 48,
          y: centerY + Math.sin(angleStep * i - Math.PI / 2) * radius - 40,
        },
        data: { member, onSelect: handleSelect },
      })),
    ];

    const e: Edge[] = others.map((member) => ({
      id: `self-${member.id}`,
      source: "self",
      target: member.id,
      style: { stroke: "#94a3b8", strokeWidth: 2 },
      animated: true,
    }));

    return { nodes: n, edges: e };
  }, [handleSelect]);

  const selectedMember = familyMembers.find((m) => m.id === selectedId);

  return (
    <div className="px-4 py-6 lg:px-8 lg:py-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center">
          <Users className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Family Health</h1>
          <p className="text-sm text-muted">View connected family members' health overview</p>
        </div>
      </div>

      {/* Family alerts */}
      {familyAlerts.map((alert, i) => (
        <div
          key={i}
          className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 mb-6 animate-fade-in-up"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800 font-medium">{alert}</p>
        </div>
      ))}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Graph */}
        <div className="flex-1 bg-surface rounded-2xl border border-border overflow-hidden" style={{ height: 480 }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            panOnDrag
            zoomOnScroll={false}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={16} size={1} color="var(--border-color)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>

        {/* Side panel */}
        <div className="lg:w-80">
          {selectedMember ? (
            <div className="bg-surface rounded-2xl border border-border p-5 animate-fade-in-up">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm">
                    {selectedMember.initials}
                  </div>
                  <div>
                    <p className="font-semibold">{selectedMember.name}</p>
                    <p className="text-xs text-muted">{selectedMember.relation}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedId(null)} className="p-1.5 rounded-lg hover:bg-surface-hover transition">
                  <X className="w-4 h-4 text-muted" />
                </button>
              </div>

              <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">
                Latest Parameters
              </h3>
              <div className="space-y-2">
                {selectedMember.topParams.map((p) => (
                  <div key={p.name} className="flex items-center justify-between p-3 rounded-xl bg-surface-hover">
                    <span className="text-sm">{p.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{p.value}</span>
                      <span
                        className={cn(
                          "w-2 h-2 rounded-full",
                          p.status === "normal" && "bg-emerald-500",
                          p.status === "low" && "bg-blue-500",
                          p.status === "high" && "bg-red-500"
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-surface rounded-2xl border border-border p-8 text-center">
              <Users className="w-8 h-8 text-muted mx-auto mb-2" />
              <p className="text-sm text-muted">
                Click on a family member to view their health summary
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
