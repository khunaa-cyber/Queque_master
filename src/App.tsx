import React, { useState, useMemo } from 'react';
import { 
  Play, 
  Plus, 
  Trash2, 
  BarChart3, 
  Presentation, 
  Settings, 
  ArrowRight,
  Stethoscope,
  Building2,
  Clock,
  Layers,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Process, 
  calculateFCFS, 
  calculateSJF, 
  calculatePriority, 
  calculateRR, 
  COLORS,
  Results
} from './schedulingLogic.ts';
import { cn } from './lib/utils.ts';

// --- Components ---

const HeapVisualizer = ({ processes, algo }: { processes: Process[], algo: string }) => {
  const sorted = useMemo(() => {
    return [...processes].sort((a, b) => {
      if (algo === 'Priority') return a.priority - b.priority;
      if (algo === 'SJF') return a.burstTime - b.burstTime;
      return a.arrivalTime - b.arrivalTime;
    });
  }, [processes, algo]);

  const getPos = (index: number) => {
    const level = Math.floor(Math.log2(index + 1));
    const posInLevel = index - (Math.pow(2, level) - 1);
    const totalInLevel = Math.pow(2, level);
    const x = (posInLevel + 0.5) * (100 / totalInLevel);
    const y = level * 70 + 40;
    return { x, y };
  };

  return (
    <section className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-sm">
          <Layers size={18} className="text-blue-500" />
          {algo} Зэрэглэлийн Мод (Min-Heap Visualization)
        </div>
        <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest">Binary Tree Structure</span>
      </div>
      <div className="relative h-64 w-full bg-zinc-50/50 rounded-2xl overflow-hidden border border-zinc-100/50">
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {sorted.map((_, i) => {
            if (i === 0) return null;
            const parentIdx = Math.floor((i - 1) / 2);
            const p1 = getPos(parentIdx);
            const p2 = getPos(i);
            return (
              <motion.line 
                key={`line-${i}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                x1={`${p1.x}%`} y1={p1.y} 
                x2={`${p2.x}%`} y2={p2.y} 
                stroke="#e2e8f0" strokeWidth="2" strokeDasharray="4 4"
              />
            );
          })}
        </svg>
        <div className="relative w-full h-full">
          {sorted.map((p, i) => {
            const { x, y } = getPos(i);
            return (
              <motion.div
                layout
                key={p.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute w-12 h-12 rounded-full border-4 flex flex-col items-center justify-center shadow-lg shadow-zinc-200/50 z-10"
                style={{ 
                  left: `${x}%`, 
                  top: y, 
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: p.color,
                  borderColor: 'white'
                }}
              >
                <span className="text-[10px] font-black text-white drop-shadow-sm">{p.name.split(' ').pop()}</span>
                <span className="text-[9px] text-white/90 font-mono font-bold">
                  {algo === 'Priority' ? `P:${p.priority}` : algo === 'SJF' ? `B:${p.burstTime}` : `T:${i}`}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
      <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100/50 flex gap-3 items-center">
        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        <p className="text-[11px] text-blue-700 leading-tight">
          <b>Heap Root:</b> Модны хамгийн орой дээр байгаа элемент ({sorted[0]?.name}) нь дараагийн ээлжинд үйлчилгээ авах хамгийн өндөр эрхтэй үйлчлүүлэгч юм.
        </p>
      </div>
    </section>
  );
};

const Header = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => (
  <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">Q</div>
        <h1 className="font-semibold text-lg tracking-tight">QueueMaster <span className="text-zinc-400 font-normal ml-1">Pro</span></h1>
      </div>
      <nav className="flex items-center gap-1">
        <button 
          onClick={() => setActiveTab('simulation')}
          className={cn(
            "px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2",
            activeTab === 'simulation' ? "bg-zinc-900 text-white" : "hover:bg-zinc-100 text-zinc-600"
          )}
        >
          <Play size={16} /> Симуляци
        </button>
        <button 
          onClick={() => setActiveTab('presentation')}
          className={cn(
            "px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2",
            activeTab === 'presentation' ? "bg-zinc-900 text-white" : "hover:bg-zinc-100 text-zinc-600"
          )}
        >
          <Presentation size={16} /> Илтгэл
        </button>
      </nav>
    </div>
  </header>
);

const PresentationTab = () => {
  const [slide, setSlide] = useState(0);
  
  const slides = [
    {
      title: "Үйлчилгээний Төвийн Дараалал Зохицуулалт",
      subtitle: "Priority Scheduling - Эмнэлэг болон Банкны жишээн дээр",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-blue-50 border border-blue-100 space-y-4">
              <Stethoscope className="text-blue-600" size={32} />
              <h3 className="font-bold text-xl">Эмнэлгийн үйлчилгээ</h3>
              <p className="text-zinc-600 leading-relaxed text-sm">
                Түргэн тусламж, эрчимт эмчилгээний өвчтөнүүд хамгийн өндөр дараалалтай (Priority) байх ёстой. 
                Энд амь нас яригдах тул "Highest Priority First" алгоритм амин чухал.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-4">
              <Building2 className="text-emerald-600" size={32} />
              <h3 className="font-bold text-xl">Банкны үйлчилгээ</h3>
              <p className="text-zinc-600 leading-relaxed text-sm">
                VIP харилцагчид эсвэл тусгай карт эзэмшигчид давуу эрх эдэлдэг. 
                Гэхдээ жирийн иргэдийг хэт удаан хүлээлгэхгүйн тулд Round Robin эсвэл Ageing техник ашигладаг.
              </p>
            </div>
          </div>
          <div className="bg-zinc-900 text-white p-8 rounded-2xl space-y-4">
            <h4 className="text-zinc-400 uppercase text-xs font-bold tracking-widest">Гол зорилт</h4>
            <p className="text-2xl font-light leading-snug">
              "Үйлчлүүлэгчдийн дундаж хүлээлтийн хугацааг (Latency) багасгаж, үйлчилгээний нэвтрүүлэх чадварыг (Throughput) нэмэгдүүлэх."
            </p>
          </div>
        </div>
      )
    },
    {
      title: "Priority Queue & Heap Structure",
      subtitle: "Өгөгдлийн бүтэц ба Эрэмбэ (Tree Representation)",
      content: (
        <div className="space-y-6">
          <div className="flex gap-8 items-start">
            <div className="flex-1 space-y-4">
              <h3 className="text-2xl font-bold">Priority Queue гэж юу вэ?</h3>
              <p className="text-zinc-600 leading-relaxed text-sm">
                Элементүүд зөвхөн ирсэн дарааллаар нь биш, харин <b>Зэрэглэлээр (Priority)</b> эрэмбэлэгдэн гардаг дараалал юм. 
                Үүнийг хамгийн хурдан (Efficient) ажиллуулах бүтэц нь <b>Binary Heap</b> юм.
              </p>
              <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-sm">
                <h4 className="font-bold text-zinc-900 mb-2">Модон бүтцийн дүрэм:</h4>
                <ul className="space-y-2 text-zinc-600">
                  <li>• Root нь хамгийн бага (min) эсвэл их (max) утга</li>
                  <li>• Insert: О(log n) - доороос дээш "Bubble up"</li>
                  <li>• Extract: O(log n) - дээрээс доош "Heapify"</li>
                </ul>
              </div>
            </div>
            <div className="w-1/3 bg-zinc-900 rounded-3xl p-6 text-white overflow-hidden flex flex-col items-center">
              <div className="relative w-full h-48">
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                    <line x1="50%" y1="20" x2="25%" y2="72" stroke="white" strokeWidth="2" />
                    <line x1="50%" y1="20" x2="75%" y2="72" stroke="white" strokeWidth="2" />
                    <line x1="25%" y1="72" x2="15%" y2="136" stroke="white" strokeWidth="1" />
                    <line x1="25%" y1="72" x2="35%" y2="136" stroke="white" strokeWidth="1" />
                </svg>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold border-2 border-blue-400 z-10">1</div>
                <div className="absolute top-16 left-1/4 -translate-x-1/2 w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm border border-zinc-700 z-10">5</div>
                <div className="absolute top-16 right-1/4 translate-x-1/2 w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm border border-zinc-700 z-10">8</div>
                <div className="absolute top-32 left-[5%] w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] border border-zinc-700 z-10">12</div>
                <div className="absolute top-32 left-[25%] w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] border border-zinc-700 z-10">7</div>
                <div className="absolute top-32 right-[25%] w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] border border-zinc-700 z-10">9</div>
                <div className="absolute top-32 right-[5%] w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] border border-zinc-700 z-10">15</div>
              </div>
              <p className="mt-4 text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Binary Min-Heap</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Shortest Job First (SJF)",
      subtitle: "Хамгийн оновчтой (Optimal) алгоритм",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <p className="text-zinc-600 text-sm leading-relaxed">
                SJF нь бүх үйлчлүүлэгчдийн <b>дундаж хүлээлтийн хугацааг (Avg WT)</b> хамгийн бага байлгаж чаддаг алгоритм юм. 
              </p>
              <div className="bg-zinc-900 rounded-xl p-4 font-mono text-[11px] text-zinc-300 overflow-x-auto">
                <p className="text-zinc-500 mb-2">// SJF Algorithm</p>
                <div className="border-l-2 border-emerald-500 pl-3">
                  <p>ready_queue = filter(arrived);</p>
                  <p className="text-emerald-400">next = ready_queue.sortBy(burstTime)[0];</p>
                  <p>execute(next);</p>
                </div>
              </div>
            </div>
            <div className="bg-orange-50 border border-orange-100 p-6 rounded-2xl flex flex-col justify-center">
              <h4 className="font-bold text-orange-800 mb-2">Үр дүн:</h4>
              <p className="text-sm text-orange-700">Нийт хүлээлтийн хугацааг хамгийн бага утганд хүргэдэг тул онолын хувьд хамгийн "хурдан" алгоритм юм.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Priority Scheduling",
      subtitle: "Зэрэглэлээр эрэмбэлэх алгоритм",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <p className="text-zinc-600 text-sm leading-relaxed">
                Үйлчлүүлэгч бүрт оноосон <b>Priority (PR)</b> утга дээр үндэслэн хамгийн чухлыг нь эхэлж сонгоно. 
              </p>
              <div className="bg-zinc-900 rounded-xl p-4 font-mono text-[11px] text-zinc-300">
                <p className="text-zinc-500 mb-2">// Priority Scheduling</p>
                <div className="border-l-2 border-blue-500 pl-3">
                  <p>available = queue.filter(arrived);</p>
                  <p className="text-blue-400">target = available.min_by(priority);</p>
                  <p>execute(target);</p>
                </div>
              </div>
            </div>
            <div className="bg-purple-50 border border-purple-100 p-6 rounded-2xl flex flex-col justify-center">
              <h4 className="font-bold text-purple-800 mb-2">Жишээ:</h4>
              <p className="text-sm text-purple-700">"VIP харилцагч ирвэл жирийн харилцагчаас түрүүлж үйлчилнэ."</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Starvation Problem",
      subtitle: "Тэргүүлэх зэрэглэлийн алгоритмын сул тал",
      content: (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-red-50 border border-red-100 space-y-4">
            <h3 className="font-bold text-red-800 text-xl">Starvation (Өлсгөлөн)</h3>
            <p className="text-red-700 text-sm leading-relaxed">
              Хэрэв системд өндөр зэрэглэлтэй үйлчлүүлэгчид тасралтгүй ирээд байвал, бага зэрэглэлтэй үйлчлүүлэгч хэзээ ч үйлчилгээ авч чадахгүй "өлсөж" (Indefinite blocking) үлддэг.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 border border-zinc-200 rounded-xl">
              <h4 className="font-bold text-sm">Шалтгаан</h4>
              <p className="text-[11px] text-zinc-500">Зөвхөн "Чухал" хүмүүс л үйлчилгээ аваад бусад нь хүлээсээр үлдэх.</p>
            </div>
            <div className="p-4 border border-zinc-200 rounded-xl bg-emerald-50">
              <h4 className="font-bold text-sm text-emerald-800">Шийдэл: Ageing</h4>
              <p className="text-[11px] text-emerald-700">Удаан хүлээсэн хүний эрхийг аажмаар ихэсгэх замаар шударга байдлыг хангах.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Ageing Technique",
      subtitle: "Шударга байдлыг хангах арга",
      content: (
        <div className="space-y-6">
          <div className="flex gap-6 items-start">
            <div className="flex-1 space-y-4">
              <p className="text-zinc-600 text-sm leading-relaxed">
                <b>Ageing</b> гэдэг нь дараалалд хүлээж буй бага зэрэглэлтэй үйлчлүүлэгчдийн <b>Priority</b>-г тодорхой хугацааны дараа тогтмол нэмэгдүүлэх техник юм.
              </p>
              <div className="bg-zinc-900 rounded-xl p-4 font-mono text-[11px] text-zinc-300">
                <p className="text-zinc-500 mb-2">// Ageing Simulation</p>
                <div className="border-l-2 border-emerald-500 pl-3">
                  <p><span className="text-blue-400">if</span> (waitTime &gt; threshold) &#123;</p>
                  <p className="pl-4 text-emerald-400">priority -= 1; // High Priority</p>
                  <p className="pl-4">resetWaitTime();</p>
                  <p>&#125;</p>
                </div>
              </div>
            </div>
            <div className="w-1/3 bg-emerald-900 rounded-3xl p-6 text-white text-center">
              <h4 className="font-bold text-xs uppercase mb-4 opacity-50">Үр дүн</h4>
              <div className="inline-flex gap-2 items-center mb-4">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs">10</div>
                <ArrowRight size={16} className="opacity-50" />
                <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-xs font-bold">1</div>
              </div>
              <p className="text-[10px] opacity-70">Удаан хүлээх тусам зэрэглэл нь өссөөр эцэст нь үйлчилгээ авна.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Round Robin (RR)",
      subtitle: "Цагийн хуваарилалт ба Хариу үйлдэл",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <p className="text-zinc-600 text-sm leading-relaxed">
                Үйлчлүүлэгч бүрт тодорхой <b>Quantum</b> хугацаа олгоно. Хугацаа дуусвал дараагийн хүнд шилжиж, өөрөө дарааллын төгсгөлд очно.
              </p>
              <div className="bg-zinc-900 rounded-xl p-4 font-mono text-[11px] text-zinc-300">
                <p className="text-zinc-500 mb-2">// Round Robin Logic</p>
                <p>p.rem -= quantum;</p>
                <p><span className="text-blue-400">if</span> (p.rem &gt; 0) queue.push(p);</p>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl flex flex-col justify-center">
              <h4 className="font-bold text-blue-800 mb-2">Давуу тал:</h4>
              <p className="text-sm text-blue-700 leading-relaxed">
                Үйлчлүүлэгчид "өлсөхгүй". Хүн бүр үйлчилгээгээ системтэй авдаг тул банкны теллерүүдэд тохиромжтой.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Complexity Analysis",
      subtitle: "Алгоритмуудын хурд ба санах ойн шинжилгээ",
      content: (
        <div className="space-y-6">
          <div className="p-4 bg-zinc-900 rounded-2xl">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Time Complexity</h4>
                <div className="text-3xl font-mono text-emerald-400 font-bold">O(log N)</div>
                <p className="text-zinc-500 text-[11px]">Priority Queue (Heap) ашиглан элемент нэмэх, хасах хугацаа.</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Space Complexity</h4>
                <div className="text-3xl font-mono text-blue-400 font-bold">O(N)</div>
                <p className="text-zinc-500 text-[11px]">Үйлчлүүлэгчдийн мэдээллийг хадгалахад шаардагдах санах ой.</p>
              </div>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-zinc-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-100">
                <tr>
                  <th className="px-6 py-4 font-bold">Үйлдэл</th>
                  <th className="px-6 py-4 font-bold">Binary Heap</th>
                  <th className="px-6 py-4 font-bold">Тайлбар</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                <tr>
                  <td className="px-6 py-4 font-medium">Element нэмэх</td>
                  <td className="px-6 py-4 font-mono text-blue-600">O(log n)</td>
                  <td className="px-6 py-4 text-xs text-zinc-500">Үйлчлүүлэгч шинээр ирэх үед модон бүтцийг шинэчлэх хугацаа.</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-medium">Extract Min</td>
                  <td className="px-6 py-4 font-mono text-blue-600">O(log n)</td>
                  <td className="px-6 py-4 text-xs text-zinc-500">Дарааллаас хамгийн өндөр эрхтэйг нь сонгож авах хугацаа.</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-medium">Find Min</td>
                  <td className="px-6 py-4 font-mono text-emerald-600">O(1)</td>
                  <td className="px-6 py-4 text-xs text-zinc-500">Модны Root руу шууд хандах тул тогтмол хугацаа шаардана.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-zinc-400 italic">* Binary Heap бүтэц нь Priority Scheduling-ийг бодит цагт хурдан ажиллуулах хамгийн оновчтой бүтэц юм.</p>
        </div>
      )
    },
    {
      title: "Priority Scheduling Logic",
      subtitle: "Кодын түвшний тайлбар",
      content: (
        <div className="space-y-6">
          <div className="bg-zinc-900 rounded-3xl p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-zinc-500 font-mono text-sm">// Algorithm Implementation</span>
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/20" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
                <div className="w-3 h-3 rounded-full bg-green-500/20" />
              </div>
            </div>
            <div className="font-mono text-lg space-y-3">
              <p className="text-zinc-400 italic text-sm">// 1. Ирсэн бүх үйлчлүүлэгчдийг шүүх</p>
              <p className="text-blue-400">let <span className="text-white">available</span> = queue.filter(p =&gt; p.arrivalTime &lt;= currentTime);</p>
              
              <p className="text-zinc-400 italic text-sm pt-4">// 2. Хамгийн өндөр эрхтэйг (Priority бага) сонгох</p>
              <p className="text-blue-400">available.sort((a, b) =&gt; a.priority - b.priority);</p>
              <p className="text-purple-400">let <span className="text-white">nextJob</span> = available[0];</p>
              
              <p className="text-zinc-400 italic text-sm pt-4">// 3. Үйлчилгээ үзүүлэх</p>
              <p className="text-white">currentTime += nextJob.burstTime;</p>
              <p className="text-emerald-400">markAsCompleted(nextJob);</p>
            </div>
          </div>
          <div className="flex gap-4 p-4 bg-amber-50 border border-amber-100 rounded-2xl">
            <div className="p-2 bg-amber-200 rounded-lg h-fit">💡</div>
            <p className="text-xs text-amber-900 leading-relaxed">
              <b>Анхаар:</b> Хэрэв хоёр хүний зэрэглэл ижил бол ирсэн цагаар (FCFS) нь дарааллыг шийднэ. Үүнийг "Tie-breaker" гэж нэрлэдэг.
            </p>
          </div>
        </div>
      )
    },
    {
      title: "Wait vs Turnaround Time",
      subtitle: "Гүйцэтгэлийн хэмжүүрүүд",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-zinc-50 rounded-xl">
              <h4 className="font-bold text-sm mb-2">Wait Time (WT)</h4>
              <div className="bg-white border p-2 rounded text-[10px] font-mono mb-2">WT = Turnaround - Burst</div>
              <p className="text-xs text-zinc-500">Үйлчлүүлэгч ирсэн цагаасаа хойш дараалалд хүлээсэн хугацаа.</p>
            </div>
            <div className="p-4 bg-zinc-50 rounded-xl">
              <h4 className="font-bold text-sm mb-2">Turnaround Time (TAT)</h4>
              <div className="bg-white border p-1.5 rounded text-[10px] font-mono mb-2">TAT = Completion - Arrival</div>
              <p className="text-xs text-zinc-500">Үйлчилгээ дуусах хүртэлх нийт хугацаа.</p>
            </div>
          </div>
          <div className="bg-zinc-900 p-6 rounded-2xl text-white text-center">
            <p className="text-xs text-zinc-400">Бидний зорилго бол WT-г аль болох бага байлгаж, нэвтрүүлэх чадварыг ихэсгэх юм.</p>
          </div>
        </div>
      )
    },
    {
      title: "Дүгнэлт ба Асуултууд",
      subtitle: "Оновчлолын үр дүн",
      content: (
        <div className="space-y-6 text-center py-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 text-blue-600 rounded-full mb-6">
            <Presentation size={40} />
          </div>
          <h2 className="text-3xl font-black">Анхаарал хандуулсанд баярлалаа!</h2>
          <p className="text-zinc-500 max-w-lg mx-auto text-sm">
            Дараалал зохицуулалтын алгоритмууд нь компьютер болон бодит амьдрал дахь үйлчилгээний соёлыг оновчтой болгоход маш чухал үүрэгтэй.
          </p>
          <div className="flex justify-center gap-4 mt-8">
             <div className="px-6 py-2 bg-blue-600 text-white rounded-full font-bold shadow-lg shadow-blue-500/20 text-sm">Асуулт байна уу?</div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 h-full flex flex-col">
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <span className="text-blue-600 font-bold text-sm uppercase tracking-widest">{slide + 1} / {slides.length}</span>
              <h2 className="text-5xl font-black tracking-tight">{slides[slide].title}</h2>
              <p className="text-xl text-zinc-500">{slides[slide].subtitle}</p>
            </div>
            
            <div className="py-8 border-y border-zinc-100">
              {slides[slide].content}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between mt-12 bg-white p-4 rounded-2xl shadow-xl shadow-zinc-200/50 border border-zinc-100">
        <button 
          onClick={() => setSlide(Math.max(0, slide - 1))}
          disabled={slide === 0}
          className="p-3 disabled:opacity-30 hover:bg-zinc-100 rounded-full transition-colors"
        >
          <ChevronLeft />
        </button>
        <div className="flex gap-2">
          {slides.map((_, i) => (
            <div key={i} className={cn("h-1.5 rounded-full transition-all", i === slide ? "w-8 bg-blue-600" : "w-1.5 bg-zinc-200")} />
          ))}
        </div>
        <button 
          onClick={() => setSlide(Math.min(slides.length - 1, slide + 1))}
          disabled={slide === slides.length - 1}
          className="p-3 disabled:opacity-30 hover:bg-zinc-100 rounded-full transition-colors"
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('simulation');
  const [processes, setProcesses] = useState<Process[]>([
    { id: '1', name: 'Өвчтөн A', arrivalTime: 0, burstTime: 8, priority: 2, color: COLORS[0] },
    { id: '2', name: 'Өвчтөн B', arrivalTime: 1, burstTime: 4, priority: 1, color: COLORS[1] },
    { id: '3', name: 'Өвчтөн C', arrivalTime: 2, burstTime: 9, priority: 3, color: COLORS[2] },
    { id: '4', name: 'Өвчтөн D', arrivalTime: 3, burstTime: 5, priority: 2, color: COLORS[3] },
  ]);
  const [quantum, setQuantum] = useState(2);
  const [selectedAlgo, setSelectedAlgo] = useState('FCFS');

  const comparativeResults = useMemo(() => {
    return {
      FCFS: calculateFCFS(processes),
      SJF: calculateSJF(processes),
      Priority: calculatePriority(processes),
      RR: calculateRR(processes, quantum)
    };
  }, [processes, quantum]);

  const results = comparativeResults[selectedAlgo as keyof typeof comparativeResults];

  const bestAlgo = useMemo(() => {
    const algos = Object.entries(comparativeResults);
    algos.sort((a, b) => a[1].avgWaitTime - b[1].avgWaitTime);
    return { name: algos[0][0], avgWait: algos[0][1].avgWaitTime };
  }, [comparativeResults]);

  const addProcess = () => {
    const id = (processes.length + 1).toString();
    const newP: Process = {
      id,
      name: `Үйлчлүүлэгч ${String.fromCharCode(65 + processes.length)}`,
      arrivalTime: Math.max(0, processes[processes.length - 1]?.arrivalTime || 0),
      burstTime: 5,
      priority: 1,
      color: COLORS[processes.length % COLORS.length]
    };
    setProcesses([...processes, newP]);
  };

  const removeProcess = (id: string) => {
    setProcesses(processes.filter(p => p.id !== id));
  };

  const updateProcess = (id: string, field: keyof Process, value: any) => {
    setProcesses(processes.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const statsData = processes.map(p => {
    const stat = results.processStats.find(s => s.id === p.id);
    return {
      name: p.name,
      'Хүлээлтийн хугацаа': stat?.waitTime || 0,
      'Бүрэн хугацаа': stat?.turnaroundTime || 0,
    };
  });

  return (
    <div className="min-h-screen bg-[#FBFBFB] text-zinc-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'simulation' ? (
          <div className="grid grid-cols-12 gap-8 items-start">
            
            {/* Left: Configuration */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              <section className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold">
                    <Settings size={18} className="text-zinc-400" />
                    Тохиргоо
                  </div>
                  <button 
                    onClick={addProcess}
                    className="p-2 bg-zinc-900 text-white rounded-full hover:bg-zinc-800 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Алгоритм</label>
                    <select 
                      value={selectedAlgo}
                      onChange={(e) => setSelectedAlgo(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
                    >
                      <option value="FCFS">FCFS (Шууд дараалал)</option>
                      <option value="SJF">SJF (Богино нь эхэлж)</option>
                      <option value="Priority">Priority (Зэрэглэлээр)</option>
                      <option value="RR">Round Robin (Хуваарьт)</option>
                    </select>
                  </div>

                  {selectedAlgo === 'RR' && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Time Quantum: {quantum}</label>
                      <input 
                        type="range" min="1" max="10" 
                        value={quantum}
                        onChange={(e) => setQuantum(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                  {processes.map((p) => (
                    <div key={p.id} className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: p.color }} />
                          <input 
                            type="text" 
                            value={p.name} 
                            onChange={(e) => updateProcess(p.id, 'name', e.target.value)}
                            className="bg-transparent font-bold outline-none w-24 text-sm"
                          />
                        </div>
                        <button onClick={() => removeProcess(p.id)} className="text-zinc-300 hover:text-red-500 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1 group relative">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1">
                            Ирсэн (AT)
                          </span>
                          <input 
                            type="number" value={p.arrivalTime} 
                            onChange={(e) => updateProcess(p.id, 'arrivalTime', parseInt(e.target.value) || 0)}
                            className="w-full bg-white border border-zinc-200 rounded-lg p-1.5 text-xs text-center focus:ring-1 focus:ring-blue-500 outline-none" 
                          />
                          <div className="absolute bottom-full left-0 mb-2 w-32 p-2 bg-zinc-900 text-white text-[9px] rounded hidden group-hover:block z-50">
                            <b>Arrival Time:</b> Үйлчилгээний цэгт ирсэн цаг (минут/секунд).
                          </div>
                        </div>
                        <div className="space-y-1 group relative">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1">
                            Үйлчилгээ (BT)
                          </span>
                          <input 
                            type="number" value={p.burstTime} 
                            onChange={(e) => updateProcess(p.id, 'burstTime', parseInt(e.target.value) || 1)}
                            className="w-full bg-white border border-zinc-200 rounded-lg p-1.5 text-xs text-center focus:ring-1 focus:ring-blue-500 outline-none" 
                          />
                          <div className="absolute bottom-full left-0 mb-2 w-32 p-2 bg-zinc-900 text-white text-[9px] rounded hidden group-hover:block z-50">
                            <b>Burst Time:</b> Үйлчилгээг бүрэн авч дуусах хугацаа.
                          </div>
                        </div>
                        <div className="space-y-1 group relative">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1">
                            Зэрэглэл (PR)
                          </span>
                          <input 
                            type="number" value={p.priority} 
                            onChange={(e) => updateProcess(p.id, 'priority', parseInt(e.target.value) || 1)}
                            className="w-full bg-white border border-zinc-200 rounded-lg p-1.5 text-xs text-center focus:ring-1 focus:ring-blue-500 outline-none" 
                          />
                          <div className="absolute bottom-full left-0 mb-2 w-32 p-2 bg-zinc-900 text-white text-[9px] rounded hidden group-hover:block z-50">
                            <b>Priority:</b> Зэрэглэл. Бага утга нь өндөр эрх гэсэн үг.
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right: Results */}
            <div className="col-span-12 lg:col-span-8 space-y-8">
              
              {/* Comparison Dashboard */}
              <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {Object.entries(comparativeResults).map(([name, res]) => (
                  <div 
                    key={name}
                    onClick={() => setSelectedAlgo(name)}
                    className={cn(
                      "p-4 rounded-3xl border transition-all cursor-pointer group",
                      selectedAlgo === name 
                        ? "bg-white border-blue-200 shadow-md ring-2 ring-blue-500/10 scale-[1.02]" 
                        : "bg-white/50 border-zinc-100 opacity-60 hover:opacity-100"
                    )}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={cn("text-[10px] font-black uppercase tracking-widest", selectedAlgo === name ? "text-blue-600" : "text-zinc-400")}>{name}</span>
                      {bestAlgo.name === name && (
                        <div className="bg-emerald-500 text-white text-[8px] px-1.5 py-0.5 rounded-full font-bold">BEST</div>
                      )}
                    </div>
                    <div className="text-2xl font-mono font-bold leading-tight">{res.avgWaitTime.toFixed(1)}</div>
                    <div className="text-[10px] text-zinc-400 font-medium">Дундаж хүлээлт</div>
                  </div>
                ))}
              </section>

              {/* Priority Heap Visualization */}
              <HeapVisualizer processes={processes} algo={selectedAlgo} />

              {/* Gantt Chart */}
              <section className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold">
                    <Layers size={18} className="text-zinc-400" />
                    Timeline (Gantt Chart)
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400">Avg Wait:</span>
                      <span className="font-mono font-bold text-blue-600">{results.avgWaitTime.toFixed(1)}ms</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400">Avg Turnaround:</span>
                      <span className="font-mono font-bold text-emerald-600">{results.avgTurnaroundTime.toFixed(1)}ms</span>
                    </div>
                  </div>
                </div>

                <div className="relative pt-6 pb-2 px-2 overflow-x-auto scrollbar-hide">
                  <div className="flex min-w-max h-16 bg-zinc-50 rounded-xl relative border border-zinc-100">
                    {/* Time markers */}
                    <div className="absolute -top-6 left-0 w-full flex justify-between px-1">
                      {Array.from({ length: 21 }).map((_, i) => (
                        <div key={i} className="text-[10px] font-mono text-zinc-400 w-4 text-center">{i}</div>
                      ))}
                    </div>
                    {/* Gantt blocks */}
                    {results.gantt.map((entry, idx) => {
                      const p = processes.find(proc => proc.id === entry.processId);
                      return (
                        <motion.div
                          layoutId={`${entry.processId}-${idx}`}
                          key={`${entry.processId}-${idx}`}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="h-full flex items-center justify-center text-[10px] font-bold text-white relative group"
                          style={{ 
                            width: `${(entry.endTime - entry.startTime) * 40}px`,
                            backgroundColor: p?.color,
                            marginLeft: idx === 0 ? `${entry.startTime * 40}px` : 0
                          }}
                        >
                          {entry.name}
                          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 bg-zinc-900 text-white p-2 rounded text-[8px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                            {entry.startTime} - {entry.endTime} ({entry.endTime - entry.startTime}ms)
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Analytics */}
              <section className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
                <div className="flex items-center gap-2 font-bold">
                  <BarChart3 size={18} className="text-zinc-400" />
                  Шинжилгээ
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statsData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12 }} 
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12 }} 
                      />
                      <Tooltip 
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                      <Bar dataKey="Хүлээлтийн хугацаа" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Бүрэн хугацаа" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* Theoretical Analysis Table */}
              <section className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-50 border-b border-zinc-100">
                    <tr>
                      <th className="px-6 py-4 font-bold text-zinc-400 uppercase tracking-wider text-[10px]">Нэр</th>
                      <th className="px-6 py-4 font-bold text-zinc-400 uppercase tracking-wider text-[10px]">Хүлээлт (WT)</th>
                      <th className="px-6 py-4 font-bold text-zinc-400 uppercase tracking-wider text-[10px]">Бүрэн (TAT)</th>
                      <th className="px-6 py-4 font-bold text-zinc-400 uppercase tracking-wider text-[10px]">Дууссан (CT)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {results.processStats.map((stat) => {
                      const p = processes.find(proc => proc.id === stat.id);
                      return (
                        <tr key={stat.id} className="hover:bg-zinc-50/50 transition-colors">
                          <td className="px-6 py-4 font-bold">{p?.name}</td>
                          <td className="px-6 py-4 font-mono text-blue-600">{stat.waitTime}</td>
                          <td className="px-6 py-4 font-mono text-emerald-600">{stat.turnaroundTime}</td>
                          <td className="px-6 py-4 font-mono">{stat.completionTime}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>
            </div>
          </div>
        ) : (
          <PresentationTab />
        )}
      </main>
    </div>
  );
}
