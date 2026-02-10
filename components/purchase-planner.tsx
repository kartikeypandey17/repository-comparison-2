"use client"

import React from "react"
import { useState, useMemo } from "react"
import { useAuth } from "@/lib/auth-context"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import {
  ShoppingCart,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  Lightbulb,
  TrendingDown,
} from "lucide-react"

const CATEGORIES = [
  "food",
  "transport",
  "shopping",
  "coffee",
  "entertainment",
  "utilities",
  "health",
  "other",
]

export function PurchasePlanner() {
  const { isLoggedIn, dailyBudget, todaySpent, dayRecords } = useAuth()
  const [itemName, setItemName] = useState("")
  const [itemCost, setItemCost] = useState("")
  const [itemCategory, setItemCategory] = useState("")
  const [isNeed, setIsNeed] = useState(true)
  const [showInsight, setShowInsight] = useState(false)

  const remaining = dailyBudget - todaySpent
  const cost = Number(itemCost) || 0
  const fitsInBudget = cost <= remaining

  const weeklyData = useMemo(() => {
    const days: { day: string; spent: number }[] = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
      const record = dayRecords.find((r) => r.date === dateStr)

      days.push({
        day: dayNames[date.getDay()],
        spent: record?.totalSpent || 0,
      })
    }

    return days
  }, [dayRecords])

  const categorySpending = useMemo(() => {
    const spending: Record<string, number> = {}
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    dayRecords.forEach((record) => {
      if (new Date(record.date) >= thirtyDaysAgo) {
        record.expenses.forEach((expense) => {
          spending[expense.category] =
            (spending[expense.category] || 0) + expense.amount
        })
      }
    })

    return spending
  }, [dayRecords])

  const topCategory = useMemo(() => {
    const entries = Object.entries(categorySpending)
    if (entries.length === 0) return null
    entries.sort((a, b) => b[1] - a[1])
    return { name: entries[0][0], amount: entries[0][1] }
  }, [categorySpending])

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault()
    if (!itemName || !itemCost) return
    setShowInsight(true)
  }

  if (!isLoggedIn) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <ShoppingCart className="mb-4 h-12 w-12 text-muted-foreground" />
          <h3 className="mb-2 text-lg font-semibold text-foreground">
            Smart Purchase Planner
          </h3>
          <p className="text-center text-sm text-muted-foreground">
            Sign in to get smart insights on your purchases and spending habits.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Should I Buy This? */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-foreground">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Should I Buy This?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCheck} className="space-y-4">
            <div>
              <Label className="text-foreground">Item Name</Label>
              <Input
                placeholder="e.g. New headphones"
                value={itemName}
                onChange={(e) => {
                  setItemName(e.target.value)
                  setShowInsight(false)
                }}
              />
            </div>
            <div>
              <Label className="text-foreground">Cost</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="0"
                  className="pl-9"
                  value={itemCost}
                  onChange={(e) => {
                    setItemCost(e.target.value)
                    setShowInsight(false)
                  }}
                  min="1"
                />
              </div>
            </div>
            <div>
              <Label className="text-foreground">Category</Label>
              <Select value={itemCategory} onValueChange={setItemCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-foreground">
                {isNeed ? "This is a Need" : "This is a Want"}
              </Label>
              <Switch
                checked={!isNeed}
                onCheckedChange={(checked) => setIsNeed(!checked)}
              />
            </div>

            <Button type="submit" className="w-full">
              Check My Budget
            </Button>
          </form>

          {/* Insight */}
          {showInsight && (
            <div className="mt-4 rounded-lg border border-border bg-secondary/30 p-4">
              <div className="mb-2 flex items-center gap-2">
                {fitsInBudget ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                )}
                <span className="font-semibold text-foreground">
                  {fitsInBudget
                    ? `"${itemName}" fits your budget!`
                    : `"${itemName}" exceeds your remaining budget.`}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {"You have ₹"}
                {remaining.toLocaleString("en-IN")}
                {" left today. This purchase costs ₹"}
                {cost.toLocaleString("en-IN")}
                {fitsInBudget
                  ? `. You'll still have ₹${(remaining - cost).toLocaleString("en-IN")} remaining.`
                  : `. You'd overspend by ₹${(cost - remaining).toLocaleString("en-IN")}.`}
              </p>
              {!isNeed && !fitsInBudget && (
                <Badge variant="outline" className="mt-2">
                  Consider saving for this want
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Spending Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base text-foreground">
            Weekly Spending
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis
                  fontSize={12}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `₹${value.toLocaleString("en-IN")}`,
                    "Spent",
                  ]}
                />
                <Bar dataKey="spent" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      {topCategory && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Lightbulb className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">
                Spending Insight
              </p>
              <p className="text-sm text-muted-foreground">
                {"You've spent ₹"}
                {topCategory.amount.toLocaleString("en-IN")}
                {" on "}
                {topCategory.name}
                {" this month. Reducing by 20% could save you ₹"}
                {Math.round(topCategory.amount * 0.2 * 12).toLocaleString("en-IN")}
                {"/year!"}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
