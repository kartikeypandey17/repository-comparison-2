"use client"

import React from "react"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { CircularProgress } from "@/components/circular-progress"
import {
  Plus,
  Trash2,
  IndianRupee,
  Coffee,
  Car,
  ShoppingBag,
  Utensils,
  Zap,
  Film,
  HeartPulse,
  MoreHorizontal,
} from "lucide-react"

const CATEGORIES = [
  { value: "food", label: "Food", icon: Utensils },
  { value: "transport", label: "Transport", icon: Car },
  { value: "shopping", label: "Shopping", icon: ShoppingBag },
  { value: "coffee", label: "Coffee", icon: Coffee },
  { value: "entertainment", label: "Entertainment", icon: Film },
  { value: "utilities", label: "Utilities", icon: Zap },
  { value: "health", label: "Health", icon: HeartPulse },
  { value: "other", label: "Other", icon: MoreHorizontal },
]

function getCategoryIcon(categoryValue: string) {
  const cat = CATEGORIES.find((c) => c.value === categoryValue)
  return cat ? cat.icon : MoreHorizontal
}

function getCategoryLabel(categoryValue: string) {
  const cat = CATEGORIES.find((c) => c.value === categoryValue)
  return cat ? cat.label : categoryValue
}

function formatRupee(value: number): string {
  if (Number.isInteger(value)) return value.toLocaleString("en-IN")
  return value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function getDailyFor(spendable: number, days: number): string {
  return formatRupee(parseFloat((spendable / days).toFixed(2)))
}

export function BudgetTracker() {
  const { isLoggedIn, dailyBudget, todaySpent, todayExpenses, addExpense, deleteExpense, daysInCurrentMonth, spendableAmount, user } = useAuth()
  const emergencyAmount = user?.emergencyMedicalSavings || 0
  const [dialogOpen, setDialogOpen] = useState(false)
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [description, setDescription] = useState("")
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const remaining = dailyBudget - todaySpent
  const isOverBudget = remaining < 0

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || !category) return

    addExpense(Number(amount), category, description)
    setAmount("")
    setCategory("")
    setDescription("")
    setDialogOpen(false)
  }

  const handleDelete = (id: string) => {
    setDeletingId(id)
    setTimeout(() => {
      deleteExpense(id)
      setDeletingId(null)
    }, 300)
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg text-foreground">Daily Budget Tracker</CardTitle>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1">
                <Plus className="h-4 w-4" />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-foreground">Log New Expense</DialogTitle>
                <DialogDescription>
                  Add your expense to track your daily budget.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <Label className="text-foreground">Amount</Label>
                  <div className="relative mt-1">
                    <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="number"
                      placeholder="0"
                      className="pl-9"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      min="1"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-foreground">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          <span className="flex items-center gap-2">
                            <cat.icon className="h-4 w-4" />
                            {cat.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-foreground">Description (optional)</Label>
                  <Input
                    placeholder="What was this for?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full">
                  Add Expense
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Circular progress and stats */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <CircularProgress value={todaySpent} max={dailyBudget} />
            </div>

            <div className="grid w-full grid-cols-3 gap-3">
              <div className="rounded-lg border border-border bg-secondary/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">
                  Daily Budget ({daysInCurrentMonth} days)
                </p>
                <p className="text-lg font-bold text-foreground">
                  {"₹"}{formatRupee(dailyBudget)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-secondary/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">
                  Spent Today
                </p>
                <p className="text-lg font-bold text-primary">
                  {"₹"}{formatRupee(todaySpent)}
                </p>
              </div>
              <div className={`rounded-lg border p-3 text-center ${isOverBudget ? "border-destructive/30 bg-destructive/5" : "border-success/30 bg-success/5"}`}>
                <p className="text-xs text-muted-foreground">
                  Remaining
                </p>
                <p className={`text-lg font-bold ${isOverBudget ? "text-destructive" : "text-green-600"}`}>
                  {isOverBudget ? "-" : ""}{"₹"}
                  {formatRupee(Math.abs(remaining))}
                </p>
              </div>
            </div>
          </div>

          {/* Per-month breakdown */}
          <div className="rounded-lg border border-border bg-secondary/30 p-4">
            <p className="mb-2 text-sm font-medium text-foreground">
              Spendable: {"₹"}{formatRupee(spendableAmount)} / month
              {emergencyAmount > 0 && (
                <span className="ml-1 text-xs text-muted-foreground">(incl. {"₹"}{formatRupee(emergencyAmount)} medical deducted)</span>
              )}
            </p>
            <div className="flex items-center gap-3">
              {[28, 30, 31].map((d) => (
                <span key={d} className={`rounded-md px-2 py-1 text-xs ${d === daysInCurrentMonth ? "bg-primary/10 font-bold text-primary" : "text-muted-foreground"}`}>
                  {d} days{" "}
                  <span className="font-medium">
                    {"₹"}{getDailyFor(spendableAmount, d)}
                  </span>
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              This month has {daysInCurrentMonth} days (highlighted above).
            </p>
          </div>

          {/* Today's expenses */}
          <div>
            <h4 className="mb-3 font-medium text-foreground">
              {"Today's Expenses"}
            </h4>
            {todayExpenses.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No expenses logged yet today. Start by clicking &quot;Add Expense&quot; above.
              </p>
            ) : (
              <div className="space-y-2">
                {todayExpenses.map((expense) => {
                  const Icon = getCategoryIcon(expense.category)
                  return (
                    <div
                      key={expense.id}
                      className={`flex items-center justify-between rounded-lg border border-border bg-card p-3 transition-all ${deletingId === expense.id ? "scale-95 opacity-0" : ""}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {getCategoryLabel(expense.category)}
                          </p>
                          {expense.description && (
                            <p className="text-xs text-muted-foreground">
                              {expense.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {"₹"}{expense.amount.toLocaleString("en-IN")}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(expense.id)}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Delete expense: ${getCategoryLabel(expense.category)}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
