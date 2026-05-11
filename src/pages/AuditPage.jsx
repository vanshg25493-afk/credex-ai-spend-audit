import { useState, useEffect } from "react";
import { toolsPricing, analyzeSpend, analyzeOverlap } from "@/audit-engine/rules";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus, Sparkles, TrendingDown, ArrowRight, CheckCircle2, AlertTriangle, ExternalLink, ListChecks, Moon, Sun, Download, PieChart as PieChartIcon } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function AuditPage() {
  const [tools, setTools] = useLocalStorage("credex-tools", []);
  const [showResults, setShowResults] = useState(false);

  // Form State
  const [currentTool, setCurrentTool] = useState("ChatGPT");
  const [currentPlan, setCurrentPlan] = useState("Plus");
  const [monthlySpend, setMonthlySpend] = useState("");
  const [seats, setSeats] = useState(1);
  const [useCase, setUseCase] = useState("development");

  // Lead capture state
  const [email, setEmail] = useState("");
  const [leadCaptured, setLeadCaptured] = useState(false);

  // Theme state
  const [theme, setTheme] = useLocalStorage("theme", "light");

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const handleAddTool = () => {
    if (!monthlySpend) return;
    const newTool = {
      id: Date.now().toString(),
      toolName: currentTool,
      currentPlan,
      monthlySpend: parseFloat(monthlySpend),
      seats: parseInt(seats, 10),
      useCase
    };
    setTools([...tools, newTool]);
    setMonthlySpend("");
    setSeats(1);
  };

  const removeTool = (id) => {
    setTools(tools.filter(t => t.id !== id));
  };

  const handleAudit = () => {
    if (tools.length === 0) return;
    setShowResults(true);
  };

  const resetAudit = () => {
    setShowResults(false);
  };

  const exportToCSV = () => {
    const headers = ["Tool Name", "Plan", "Seats", "Monthly Spend", "Estimated Savings", "Recommendation"];
    const rows = auditResults.map(r => [
      r.toolName,
      r.currentPlan || "API",
      r.seats,
      r.monthlySpend,
      r.estimatedSavings,
      `"${r.recommendation.replace(/"/g, '""')}"`
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "credex_ai_audit_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculations
  const totalSpend = tools.reduce((acc, t) => acc + t.monthlySpend, 0);
  
  const auditResults = tools.map(t => {
    const analysis = analyzeSpend(t);
    return { ...t, ...analysis };
  });

  const totalMonthlySavings = auditResults.reduce((acc, r) => acc + r.estimatedSavings, 0);
  const totalAnnualSavings = totalMonthlySavings * 12;

  const overlaps = analyzeOverlap(tools);
  
  const chartData = Array.from({ length: 12 }).map((_, i) => ({
    month: `Mo ${i + 1}`,
    currentBurn: totalSpend * (i + 1),
    optimizedBurn: (totalSpend - totalMonthlySavings) * (i + 1),
  }));

  const categorySpend = tools.reduce((acc, t) => {
    const cat = toolsPricing[t.toolName]?.category || "Other";
    acc[cat] = (acc[cat] || 0) + t.monthlySpend;
    return acc;
  }, {});

  const pieData = Object.keys(categorySpend).map(cat => ({
    name: cat,
    value: categorySpend[cat]
  }));
  const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const actionableChecklist = auditResults.filter(r => r.estimatedSavings > 0);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 md:p-12 font-sans selection:bg-primary/20 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Navigation / Header */}
        <div className="flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold tracking-wide border border-primary/20 shadow-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Credex AI Spend Auditor
            </span>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full hover:bg-slate-200 dark:hover:bg-slate-800">
              {theme === "light" ? <Moon className="w-5 h-5 text-slate-700" /> : <Sun className="w-5 h-5 text-yellow-400" />}
            </Button>
          </motion.div>
        </div>

        {/* Hero Section */}
        <header className="text-center space-y-4">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            Stop Overpaying for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">AI Subscriptions</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
          >
            Audit your stack instantly. Find cheaper plans, uncover feature overlaps, and project your burn rate.
          </motion.p>
        </header>

        <AnimatePresence mode="wait">
          {!showResults ? (
            <motion.div 
              key="input-form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              {/* Form Section */}
              <Card className="border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl transition-all">
                <CardHeader>
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <Plus className="w-5 h-5 text-primary" /> Add AI Subscription
                  </CardTitle>
                  <CardDescription>Enter your current tool usage to get started.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="tool">Tool Name</Label>
                    <Select id="tool" value={currentTool} onChange={(e) => {
                      setCurrentTool(e.target.value);
                      const plans = Object.keys(toolsPricing[e.target.value]?.plans || {});
                      if(plans.length > 0) setCurrentPlan(plans[0]);
                    }}>
                      {Object.keys(toolsPricing).map(tool => (
                        <option key={tool} value={tool}>{tool}</option>
                      ))}
                    </Select>
                  </div>
                  
                  {!toolsPricing[currentTool]?.isAPI && (
                    <div className="space-y-2">
                      <Label htmlFor="plan">Current Plan</Label>
                      <Select id="plan" value={currentPlan} onChange={(e) => setCurrentPlan(e.target.value)}>
                        {Object.keys(toolsPricing[currentTool]?.plans || {}).map(plan => (
                          <option key={plan} value={plan}>{plan}</option>
                        ))}
                      </Select>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="spend">Monthly Spend ($)</Label>
                      <Input 
                        id="spend" 
                        type="number" 
                        placeholder="e.g. 40" 
                        value={monthlySpend} 
                        onChange={(e) => setMonthlySpend(e.target.value)} 
                        className="bg-white dark:bg-slate-950"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="seats">Seats / Users</Label>
                      <Input 
                        id="seats" 
                        type="number" 
                        min="1" 
                        value={seats} 
                        onChange={(e) => setSeats(e.target.value)} 
                        className="bg-white dark:bg-slate-950"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="usecase">Primary Use Case</Label>
                    <Select id="usecase" value={useCase} onChange={(e) => setUseCase(e.target.value)}>
                      <option value="development">Software Development</option>
                      <option value="content">Content Creation / Copywriting</option>
                      <option value="data">Data Analysis</option>
                      <option value="casual">Casual / Personal</option>
                      <option value="learning">Learning / Education</option>
                    </Select>
                  </div>

                  <Button onClick={handleAddTool} className="w-full mt-2 hover:scale-[1.02] transition-transform" size="lg">
                    Add to Stack
                  </Button>
                </CardContent>
              </Card>

              {/* Stack Preview Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Your AI Stack</h3>
                  <motion.span 
                    key={totalSpend}
                    initial={{ scale: 1.2, color: '#3b82f6' }}
                    animate={{ scale: 1, color: '' }}
                    className="text-sm font-medium text-slate-500 bg-slate-200/50 dark:bg-slate-800 px-4 py-1.5 rounded-full"
                  >
                    Total: ${totalSpend.toFixed(2)}/mo
                  </motion.span>
                </div>
                
                {tools.length === 0 ? (
                  <div className="h-72 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/50">
                    <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }}>
                      <Sparkles className="w-12 h-12 mb-3 opacity-40 text-primary" />
                    </motion.div>
                    <p className="font-medium">Add your first tool to begin</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2 pb-4 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
                    <AnimatePresence>
                      {tools.map((t, idx) => (
                        <motion.div
                          key={t.id}
                          initial={{ opacity: 0, x: -20, y: 10 }}
                          animate={{ opacity: 1, x: 0, y: 0 }}
                          exit={{ opacity: 0, x: 20, scale: 0.95 }}
                          transition={{ delay: idx * 0.05 }}
                        >
                          <Card className="border-slate-200 dark:border-slate-800 group relative overflow-hidden hover:border-primary/50 transition-colors">
                            <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary to-blue-500"></div>
                            <CardContent className="p-4 flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold text-slate-900 dark:text-white text-lg">{t.toolName}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
                                    {t.currentPlan || "API"}
                                  </span>
                                  <span className="text-xs text-slate-500">{t.seats} seat(s)</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="font-bold text-lg">${t.monthlySpend}</span>
                                <Button variant="ghost" size="icon" onClick={() => removeTool(t.id)} className="text-slate-400 hover:text-destructive hover:bg-destructive/10 rounded-full">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
                
                {tools.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <Button 
                      onClick={handleAudit} 
                      className="w-full h-14 text-lg shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all group rounded-xl"
                    >
                      Run AI Audit <Sparkles className="ml-2 w-5 h-5 group-hover:rotate-12 transition-transform" />
                    </Button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results-dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <Button variant="outline" onClick={resetAudit} className="rounded-full">&larr; Back to Stack</Button>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={exportToCSV} className="rounded-full flex items-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-800">
                    <Download className="w-4 h-4" /> Export CSV
                  </Button>
                </div>
              </div>

              {/* Overlap Detector Alerts */}
              {overlaps.length > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <Card className="bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900/50 shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-amber-800 dark:text-amber-500 flex items-center gap-2 text-lg">
                        <AlertTriangle className="w-5 h-5" /> Feature Overlap Detected
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {overlaps.map((overlap, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm text-amber-900 dark:text-amber-400 bg-amber-100/50 dark:bg-amber-900/40 p-3 rounded-lg border border-amber-200 dark:border-amber-900/50">
                          <p>{overlap.message}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Hero Savings */}
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="md:col-span-2 bg-gradient-to-br from-primary to-blue-600 text-white border-none shadow-xl shadow-primary/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <TrendingDown className="w-40 h-40" />
                  </div>
                  <CardHeader>
                    <CardDescription className="text-white/80 text-lg font-medium">Potential Monthly Savings</CardDescription>
                    <CardTitle className="text-6xl md:text-7xl font-black tracking-tight">${totalMonthlySavings.toFixed(0)}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-white/90 text-xl flex items-center gap-2 mt-4 bg-white/10 w-fit px-4 py-2 rounded-full backdrop-blur-sm">
                      That's <strong>${totalAnnualSavings.toFixed(0)}</strong> back in your pocket annually.
                    </p>
                  </CardContent>
                </Card>

                {/* AI Summary Card */}
                <Card className="border-slate-200 dark:border-slate-800 shadow-lg bg-white/80 dark:bg-slate-900/80 backdrop-blur">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary text-xl"><Sparkles className="w-5 h-5" /> AI Executive Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
                      {totalMonthlySavings > 0 
                        ? `We found inefficiencies in your current setup. By downgrading unnecessary tiers and resolving feature overlaps, you can cut costs by $${totalAnnualSavings.toFixed(0)} annually without sacrificing productivity.` 
                        : `Great news! Your AI stack is highly optimized. You are on the right plans for your team size and use case. Keep monitoring your API usage as you scale.`}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Data Visualization Grid */}
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Burn Rate Projection Chart */}
                <Card className="lg:col-span-2 border-slate-200 dark:border-slate-800 shadow-sm">
                  <CardHeader className="pb-8">
                    <CardTitle className="text-xl">12-Month Burn Rate Projection</CardTitle>
                    <CardDescription>Visualize your cumulative AI spend over the next year.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorOpt" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            formatter={(value) => [`$${value.toFixed(0)}`, 'Cumulative Spend']}
                          />
                          <Area type="monotone" dataKey="currentBurn" name="Current Burn" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorCurrent)" />
                          <Area type="monotone" dataKey="optimizedBurn" name="Optimized Burn" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorOpt)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Category Spend Pie Chart */}
                <Card className="border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <PieChartIcon className="w-5 h-5 text-primary" /> Spend by Category
                    </CardTitle>
                    <CardDescription>Current monthly allocation.</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex items-center justify-center">
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            formatter={(value) => `$${value}`} 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                          />
                          <Legend verticalAlign="bottom" height={36} iconType="circle"/>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Breakdown */}
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Detailed Breakdown</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {auditResults.map((r, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      viewport={{ once: true }}
                    >
                      <Card className="border-slate-200 dark:border-slate-800 flex flex-col h-full hover:shadow-lg transition-shadow bg-white/50 dark:bg-slate-900/50">
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-lg">{r.toolName}</CardTitle>
                              <CardDescription className="mt-1">{r.currentPlan ? r.currentPlan : 'API Usage'} • {r.seats} Seat(s)</CardDescription>
                            </div>
                            <span className="font-bold text-xl">${r.monthlySpend}<span className="text-sm font-normal text-slate-500">/mo</span></span>
                          </div>
                        </CardHeader>
                        <CardContent className="flex-1">
                          <div className={`p-4 rounded-xl space-y-3 h-full border ${r.estimatedSavings > 0 ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/50' : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700/50'}`}>
                            {r.estimatedSavings > 0 ? (
                              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold mb-2 bg-emerald-100/50 dark:bg-emerald-900/50 w-fit px-3 py-1 rounded-full text-sm">
                                <TrendingDown className="w-4 h-4" /> Save ${r.estimatedSavings.toFixed(0)}/mo
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-slate-500 font-bold mb-2 bg-slate-200/50 dark:bg-slate-700/50 w-fit px-3 py-1 rounded-full text-sm">
                                <CheckCircle2 className="w-4 h-4" /> Optimized
                              </div>
                            )}
                            <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">{r.recommendation}</p>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{r.reasoning}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Action Plan & Checklist Export */}
              {actionableChecklist.length > 0 && (
                 <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-blue-500/5 dark:from-primary/10 dark:to-blue-500/10 shadow-md">
                   <CardHeader>
                     <CardTitle className="flex items-center gap-2 text-primary text-xl">
                       <ListChecks className="w-6 h-6" /> Your Optimization Checklist
                     </CardTitle>
                     <CardDescription className="text-base">Step-by-step actions to claim your ${totalMonthlySavings.toFixed(0)}/mo savings today.</CardDescription>
                   </CardHeader>
                   <CardContent className="space-y-4">
                     {actionableChecklist.map((item, idx) => (
                       <div key={idx} className="group flex items-start gap-4 p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-primary/40 transition-colors shadow-sm">
                         <div className="mt-1">
                           <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary accent-primary" />
                         </div>
                         <div className="flex-1">
                           <h4 className="font-semibold text-slate-900 dark:text-white text-lg">{item.recommendation}</h4>
                           <p className="text-sm text-slate-500 mt-1">Go to your {item.toolName} billing settings to make this change.</p>
                         </div>
                         <Button variant="outline" size="sm" className="hidden sm:flex group-hover:bg-primary group-hover:text-white transition-colors" asChild>
                           <a href="#" target="_blank" rel="noreferrer">Manage Billing <ExternalLink className="w-4 h-4 ml-2" /></a>
                         </Button>
                       </div>
                     ))}
                   </CardContent>
                 </Card>
              )}

              {/* Conditional CTA & Lead Capture */}
              {totalMonthlySavings > 50 && !leadCaptured && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="mt-12"
                >
                  <Card className="bg-slate-900 text-white border-none shadow-2xl overflow-hidden relative rounded-2xl">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 to-primary/30" />
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/20 rounded-full blur-3xl"></div>
                    <CardContent className="p-8 md:p-12 relative z-10 grid md:grid-cols-2 gap-10 items-center">
                      <div className="space-y-5">
                        <h3 className="text-3xl md:text-4xl font-bold leading-tight">Want us to handle this?</h3>
                        <p className="text-slate-300 text-lg leading-relaxed">
                          Get a free consultation with Credex experts. We can help you implement these savings and unlock discounted credits for your startup.
                        </p>
                      </div>
                      <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-md border border-white/20 shadow-xl space-y-5">
                        <div className="space-y-2">
                          <Label htmlFor="email" className="text-white text-base">Business Email</Label>
                          <Input 
                            id="email" 
                            type="email" 
                            placeholder="founder@startup.com" 
                            className="bg-white/5 border-white/30 text-white placeholder:text-white/50 h-12 text-lg"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                        <Button 
                          className="w-full h-12 text-lg bg-white text-slate-900 hover:bg-slate-100 font-semibold shadow-lg" 
                          onClick={() => {
                            if(email.includes('@')) setLeadCaptured(true);
                          }}
                        >
                          Claim Your Free Audit Session <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
              
              {leadCaptured && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <Card className="bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-100 rounded-2xl">
                    <CardContent className="p-10 flex flex-col items-center text-center space-y-5">
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/80 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm"
                      >
                        <CheckCircle2 className="w-10 h-10" />
                      </motion.div>
                      <h3 className="text-3xl font-bold">Success! We'll be in touch.</h3>
                      <p className="text-lg opacity-90 max-w-lg">Our team will review your stack and send a personalized optimization plan to <strong>{email}</strong> shortly.</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
