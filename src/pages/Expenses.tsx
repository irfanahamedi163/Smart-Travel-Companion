import { useState } from "react";
import { motion } from "framer-motion";
import { DollarSign, Plus, TrendingDown, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { expenses as initExpenses, expenseChartData } from "@/data/mockData";

const COLORS = ["hsl(199, 89%, 48%)", "hsl(174, 60%, 51%)", "hsl(38, 92%, 60%)", "hsl(210, 60%, 18%)"];

const Expenses = () => {
  const [expenseList, setExpenseList] = useState(initExpenses);
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");

  const total = 1500;
  const spent = expenseList.reduce((s, e) => s + e.amount, 0);

  const addExpense = () => {
    if (!desc || !amount) return;
    setExpenseList((prev) => [
      ...prev,
      { id: prev.length + 1, description: desc, amount: Number(amount), category, date: "Today" },
    ]);
    setDesc("");
    setAmount("");
  };

  return (
    <div className="container py-8 space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Expense Tracker</h1>
        <p className="text-muted-foreground">Keep your travel budget under control</p>
      </motion.div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Budget", value: `$${total}`, icon: <Wallet className="h-5 w-5" />, color: "text-primary" },
          { label: "Spent", value: `$${spent}`, icon: <TrendingDown className="h-5 w-5" />, color: "text-destructive" },
          { label: "Remaining", value: `$${total - spent}`, icon: <DollarSign className="h-5 w-5" />, color: "text-secondary" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card>
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`p-2.5 rounded-lg bg-muted ${s.color}`}>{s.icon}</div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">By Category</CardTitle></CardHeader>
          <CardContent className="flex justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={expenseChartData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {expenseChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-lg">Spending Overview</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={expenseChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {expenseChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Add Expense */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Add Expense</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 space-y-1">
              <Label>Description</Label>
              <Input placeholder="e.g. Lunch" value={desc} onChange={(e) => setDesc(e.target.value)} />
            </div>
            <div className="w-32 space-y-1">
              <Label>Amount ($)</Label>
              <Input type="number" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="w-40 space-y-1">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Food">Food</SelectItem>
                  <SelectItem value="Transport">Transport</SelectItem>
                  <SelectItem value="Lodging">Lodging</SelectItem>
                  <SelectItem value="Activities">Activities</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={addExpense} className="gap-2"><Plus className="h-4 w-4" /> Add</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expense List */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Expenses</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {expenseList.map((e) => (
            <div key={e.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
              <div>
                <p className="text-sm font-medium">{e.description}</p>
                <p className="text-xs text-muted-foreground">{e.category} · {e.date}</p>
              </div>
              <span className="font-semibold">${e.amount}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default Expenses;
