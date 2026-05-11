
export interface Process {
  id: string;
  name: string;
  arrivalTime: number;
  burstTime: number;
  priority: number; // Smaller value = Higher priority (usually)
  color: string;
}

export interface GanttEntry {
  processId: string;
  startTime: number;
  endTime: number;
  name: string;
}

export interface Results {
  gantt: GanttEntry[];
  avgWaitTime: number;
  avgTurnaroundTime: number;
  processStats: {
    id: string;
    waitTime: number;
    turnaroundTime: number;
    completionTime: number;
  }[];
}

export const COLORS = [
  '#2563eb', '#dc2626', '#16a34a', '#ca8a04', '#9333ea', '#0891b2', '#ea580c', '#4f46e5'
];

// FCFS - First Come First Served
export function calculateFCFS(processes: Process[]): Results {
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const gantt: GanttEntry[] = [];
  let currentTime = 0;
  const stats: Results['processStats'] = [];

  sorted.forEach(p => {
    if (currentTime < p.arrivalTime) {
      currentTime = p.arrivalTime;
    }
    const start = currentTime;
    currentTime += p.burstTime;
    const end = currentTime;

    gantt.push({ processId: p.id, startTime: start, endTime: end, name: p.name });

    const turnaround = end - p.arrivalTime;
    const wait = turnaround - p.burstTime;

    stats.push({ id: p.id, waitTime: wait, turnaroundTime: turnaround, completionTime: end });
  });

  return calculateAverages(stats, gantt);
}

// SJF - Shortest Job First (Non-preemptive)
export function calculateSJF(processes: Process[]): Results {
  const n = processes.length;
  const proc = processes.map(p => ({ ...p, remaining: p.burstTime, completed: false }));
  const gantt: GanttEntry[] = [];
  let currentTime = 0;
  let completedCount = 0;
  const stats: Results['processStats'] = [];

  while (completedCount < n) {
    // Find processes that have arrived and are not completed
    const available = proc.filter(p => !p.completed && p.arrivalTime <= currentTime);

    if (available.length === 0) {
      currentTime++;
      continue;
    }

    // Pick the one with shortest burst
    available.sort((a, b) => a.burstTime - b.burstTime);
    const p = available[0];

    const start = currentTime;
    currentTime += p.burstTime;
    const end = currentTime;
    p.completed = true;
    completedCount++;

    gantt.push({ processId: p.id, startTime: start, endTime: end, name: p.name });

    const turnaround = end - p.arrivalTime;
    const wait = turnaround - p.burstTime;
    stats.push({ id: p.id, waitTime: wait, turnaroundTime: turnaround, completionTime: end });
  }

  return calculateAverages(stats, gantt);
}

// Priority Scheduling (Non-preemptive)
export function calculatePriority(processes: Process[]): Results {
  const n = processes.length;
  const proc = processes.map(p => ({ ...p, completed: false }));
  const gantt: GanttEntry[] = [];
  let currentTime = 0;
  let completedCount = 0;
  const stats: Results['processStats'] = [];

  while (completedCount < n) {
    const available = proc.filter(p => !p.completed && p.arrivalTime <= currentTime);

    if (available.length === 0) {
      currentTime++;
      continue;
    }

    // Pick highest priority (lowest number)
    available.sort((a, b) => a.priority - b.priority);
    const p = available[0];

    const start = currentTime;
    currentTime += p.burstTime;
    const end = currentTime;
    p.completed = true;
    completedCount++;

    gantt.push({ processId: p.id, startTime: start, endTime: end, name: p.name });

    const turnaround = end - p.arrivalTime;
    const wait = turnaround - p.burstTime;
    stats.push({ id: p.id, waitTime: wait, turnaroundTime: turnaround, completionTime: end });
  }

  return calculateAverages(stats, gantt);
}

// Round Robin
export function calculateRR(processes: Process[], quantum: number): Results {
  const n = processes.length;
  // Sort by arrival initially
  const proc = processes
    .map(p => ({ ...p, remaining: p.burstTime, lastInterrupt: p.arrivalTime }))
    .sort((a, b) => a.arrivalTime - b.arrivalTime);
  
  const gantt: GanttEntry[] = [];
  let currentTime = 0;
  const queue: typeof proc = [];
  let processIdx = 0;
  const statsMap: Map<string, { wait: number, turnaround: number, completion: number }> = new Map();
  let completedCount = 0;

  // Add all processes that arrive at time 0
  while (processIdx < n && proc[processIdx].arrivalTime <= currentTime) {
    queue.push(proc[processIdx]);
    processIdx++;
  }

  while (completedCount < n) {
    if (queue.length === 0) {
      if (processIdx < n) {
        currentTime = proc[processIdx].arrivalTime;
        while (processIdx < n && proc[processIdx].arrivalTime <= currentTime) {
          queue.push(proc[processIdx]);
          processIdx++;
        }
      } else {
        break;
      }
    }

    const p = queue.shift()!;
    const start = currentTime;
    const executionTime = Math.min(p.remaining, quantum);
    currentTime += executionTime;
    p.remaining -= executionTime;
    const end = currentTime;

    gantt.push({ processId: p.id, startTime: start, endTime: end, name: p.name });

    // Check for new arrivals while this process was running
    while (processIdx < n && proc[processIdx].arrivalTime <= currentTime) {
      queue.push(proc[processIdx]);
      processIdx++;
    }

    if (p.remaining > 0) {
      queue.push(p);
    } else {
      completedCount++;
      const turnaround = end - p.arrivalTime;
      const wait = turnaround - p.burstTime;
      statsMap.set(p.id, { wait, turnaround, completion: end });
    }
  }

  const stats = processes.map(p => {
    const s = statsMap.get(p.id)!;
    return { id: p.id, waitTime: s.wait, turnaroundTime: s.turnaround, completionTime: s.completion };
  });

  return calculateAverages(stats, gantt);
}

function calculateAverages(stats: Results['processStats'], gantt: GanttEntry[]): Results {
  const totalWait = stats.reduce((acc, s) => acc + s.waitTime, 0);
  const totalTurnaround = stats.reduce((acc, s) => acc + s.turnaroundTime, 0);

  return {
    gantt,
    avgWaitTime: totalWait / stats.length,
    avgTurnaroundTime: totalTurnaround / stats.length,
    processStats: stats
  };
}
