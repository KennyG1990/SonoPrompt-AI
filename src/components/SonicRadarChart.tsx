import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { SonicDNA } from '../services/geminiService';

interface Props {
  data: SonicDNA;
  onChange?: (newData: SonicDNA) => void;
}

export default function SonicRadarChart({ data, onChange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const isDraggingRef = useRef(false);

  // Helper to ensure all required and optional keys are present
  const getSafeData = (raw: SonicDNA): SonicDNA => ({
    energy: raw.energy ?? 50,
    rhythmicComplexity: raw.rhythmicComplexity ?? 50,
    emotionalDarkness: raw.emotionalDarkness ?? 50,
    vocalClarity: raw.vocalClarity ?? 50,
    productionPolish: raw.productionPolish ?? 50,
    seduction: raw.seduction ?? 50,
    explicit: raw.explicit ?? 50,
  });

  // Maintain local data state for rendering the text indicators in real-time during dragging
  const [localData, setLocalData] = useState<SonicDNA>(() => getSafeData(data));

  // Sync state if external prop changes and we are NOT dragging
  useEffect(() => {
    if (!isDraggingRef.current) {
      setLocalData(getSafeData(data));
    }
  }, [data]);

  useEffect(() => {
    if (!svgRef.current) return;
    if (isDraggingRef.current) return; // Prevent rebuilding D3 DOM nodes during active drag

    const scores = [
      { axis: "Energy", value: localData.energy ?? 50, index: 0 },
      { axis: "Complexity", value: localData.rhythmicComplexity ?? 50, index: 1 },
      { axis: "Darkness", value: localData.emotionalDarkness ?? 50, index: 2 },
      { axis: "Vocal Clar.", value: localData.vocalClarity ?? 50, index: 3 },
      { axis: "Production", value: localData.productionPolish ?? 50, index: 4 },
      { axis: "Seduction", value: localData.seduction ?? 50, index: 5 },
      { axis: "Explicit", value: localData.explicit ?? 50, index: 6 }
    ];

    const keys: (keyof SonicDNA)[] = [
      "energy",
      "rhythmicComplexity",
      "emotionalDarkness",
      "vocalClarity",
      "productionPolish",
      "seduction",
      "explicit"
    ];

    const width = 300;
    const height = 300;
    const margin = 50;
    const radius = Math.min(width, height) / 2 - margin;
    
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg.append("g")
      .attr("transform", `translate(${width / 2}, ${height / 2})`);

    const angleStep = (Math.PI * 2) / scores.length;

    // Background circles
    const levels = 5;
    for (let i = 1; i <= levels; i++) {
        const r = (radius / levels) * i;
        g.append("circle")
            .attr("cx", 0)
            .attr("cy", 0)
            .attr("r", r)
            .attr("fill", "none")
            .attr("stroke", "#27272a")
            .attr("stroke-dasharray", "4,4");
    }

    // Axes
    const axis = g.selectAll(".axis")
      .data(scores)
      .enter()
      .append("g")
      .attr("class", "axis");

    axis.append("line")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", (d, i) => radius * Math.cos(angleStep * i - Math.PI / 2))
      .attr("y2", (d, i) => radius * Math.sin(angleStep * i - Math.PI / 2))
      .attr("stroke", "#3f3f46")
      .attr("stroke-width", 1);

    axis.append("text")
      .attr("x", (d, i) => (radius + 18) * Math.cos(angleStep * i - Math.PI / 2))
      .attr("y", (d, i) => (radius + 18) * Math.sin(angleStep * i - Math.PI / 2))
      .attr("dy", "0.35em")
      .attr("text-anchor", (d, i) => {
        const x = Math.cos(angleStep * i - Math.PI / 2);
        if (Math.abs(x) < 0.1) return "middle";
        return x > 0 ? "start" : "end";
      })
      .attr("fill", "#a1a1aa")
      .attr("font-size", "9px")
      .attr("font-weight", "500")
      .text(d => d.axis);

    // Data scale
    const rScale = d3.scaleLinear()
      .domain([0, 100])
      .range([0, radius]);

    const line = d3.lineRadial<any>()
      .radius(d => rScale(d.value))
      .angle((d, i) => angleStep * i)
      .curve(d3.curveLinearClosed);

    const pathData = line(scores);

    // Area path
    const path = g.append("path")
      .attr("d", pathData)
      .attr("fill", "rgba(99, 102, 241, 0.2)")
      .attr("stroke", "#6366f1")
      .attr("stroke-width", 2)
      .attr("class", "radar-area");

    const pointsGroup = g.append("g").attr("class", "points-group");

    const points = pointsGroup.selectAll(".point-node")
      .data(scores)
      .enter()
      .append("g")
      .attr("class", "point-node");

    // Visible Dot
    points.append("circle")
      .attr("class", "visible-dot")
      .attr("cx", (d, i) => rScale(d.value) * Math.cos(angleStep * i - Math.PI / 2))
      .attr("cy", (d, i) => rScale(d.value) * Math.sin(angleStep * i - Math.PI / 2))
      .attr("r", onChange ? 6 : 4)
      .attr("fill", "#6366f1")
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .style("transition", "r 0.2s, fill 0.2s")
      .style("cursor", onChange ? "grab" : "default");

    // Real-time Visual updates during dragging
    let activeValues = { ...localData };

    const updateVisuals = () => {
      const currentScores = [
        { value: activeValues.energy ?? 50, index: 0 },
        { value: activeValues.rhythmicComplexity ?? 50, index: 1 },
        { value: activeValues.emotionalDarkness ?? 50, index: 2 },
        { value: activeValues.vocalClarity ?? 50, index: 3 },
        { value: activeValues.productionPolish ?? 50, index: 4 },
        { value: activeValues.seduction ?? 50, index: 5 },
        { value: activeValues.explicit ?? 50, index: 6 }
      ];

      // Update Area
      path.attr("d", line(currentScores));

      // Update Dots
      points.each(function(d) {
        const i = d.index;
        const val = currentScores[i].value;
        const r = rScale(val);
        const angle = angleStep * i - Math.PI / 2;
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);

        d3.select(this).selectAll("circle")
          .attr("cx", x)
          .attr("cy", y);
      });
    };

    if (onChange) {
      points.append("circle")
        .attr("class", "drag-target")
        .attr("cx", (d, i) => rScale(d.value) * Math.cos(angleStep * i - Math.PI / 2))
        .attr("cy", (d, i) => rScale(d.value) * Math.sin(angleStep * i - Math.PI / 2))
        .attr("r", 20)
        .attr("fill", "transparent")
        .style("cursor", "grab")
        .call(d3.drag<any, any>()
          .on("start", function() {
            isDraggingRef.current = true;
            d3.select(this.parentNode).select(".visible-dot")
              .attr("r", 8)
              .attr("fill", "#818cf8");
            d3.select(this).style("cursor", "grabbing");
          })
          .on("drag", function(event, d) {
            const i = d.index;
            const angle = angleStep * i - Math.PI / 2;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            
            // Project the coordinate onto the axis vector
            const distance = event.x * cos + event.y * sin;
            let newValue = Math.round(rScale.invert(distance));
            newValue = Math.max(0, Math.min(100, newValue));

            const key = keys[i];
            activeValues[key] = newValue;
            
            // Instantly update local state and DOM for visual fluidity
            setLocalData({ ...activeValues });
            updateVisuals();

            // Push state back to parent in real-time
            onChange({ ...activeValues });
          })
          .on("end", function() {
            isDraggingRef.current = false;
            d3.select(this.parentNode).select(".visible-dot")
              .attr("r", 6)
              .attr("fill", "#6366f1");
            d3.select(this).style("cursor", "grab");
            
            onChange({ ...activeValues });
          })
        );
    }

  }, [localData, onChange]);

  return (
    <div className="flex flex-col items-center p-4 bg-zinc-950/50 rounded-2xl border border-zinc-800 w-full">
      <svg ref={svgRef} width={300} height={300} viewBox="0 0 300 300" className="max-w-[220px] h-auto"></svg>
      
      {/* Real-time status list displaying exactly what is calibrated */}
      <div className="w-full mt-4 grid grid-cols-4 sm:grid-cols-7 gap-2 border-t border-zinc-900/80 pt-3 text-center">
        <div>
          <div className="text-[8px] font-black uppercase tracking-wider text-zinc-500 font-mono">Energy</div>
          <div className="text-[11px] font-bold text-white font-mono mt-0.5">{(localData.energy ?? 50)}%</div>
        </div>
        <div>
          <div className="text-[8px] font-black uppercase tracking-wider text-zinc-500 font-mono">Complex.</div>
          <div className="text-[11px] font-bold text-white font-mono mt-0.5">{(localData.rhythmicComplexity ?? 50)}%</div>
        </div>
        <div>
          <div className="text-[8px] font-black uppercase tracking-wider text-zinc-500 font-mono font-sans truncate">Darkness</div>
          <div className="text-[11px] font-bold text-white font-mono mt-0.5">{(localData.emotionalDarkness ?? 50)}%</div>
        </div>
        <div>
          <div className="text-[8px] font-black uppercase tracking-wider text-zinc-500 font-mono">Clarity</div>
          <div className="text-[11px] font-bold text-white font-mono mt-0.5">{(localData.vocalClarity ?? 50)}%</div>
        </div>
        <div>
          <div className="text-[8px] font-black uppercase tracking-wider text-zinc-500 font-mono font-sans truncate">Polish</div>
          <div className="text-[11px] font-bold text-white font-mono mt-0.5">{(localData.productionPolish ?? 50)}%</div>
        </div>
        <div>
          <div className="text-[8px] font-black uppercase tracking-wider text-zinc-500 font-mono truncate">Seduction</div>
          <div className="text-[11px] font-bold text-white font-mono mt-0.5">{(localData.seduction ?? 50)}%</div>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <div className="text-[8px] font-black uppercase tracking-wider text-zinc-500 font-mono truncate">Explicit</div>
          <div className="text-[11px] font-bold text-white font-mono mt-0.5">{(localData.explicit ?? 50)}%</div>
        </div>
      </div>
      
      {onChange && (
        <div className="mt-2.5 text-[8px] font-bold text-indigo-400 tracking-wider uppercase font-mono animate-pulse flex items-center gap-1">
          <span className="inline-block w-1 h-1 bg-indigo-400 rounded-full"></span>
          Drag vertices to shape output vocals
        </div>
      )}
    </div>
  );
}
