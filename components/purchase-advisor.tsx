"use client"

import React from "react"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { EnhancedMLModel, type PurchaseFeatures, type MLPrediction } from "@/lib/ml-engine"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShoppingCart,
  Target,
  PiggyBank,
  IndianRupee,
  RotateCcw,
  Zap,
  Heart,
  Lightbulb,
  Calendar,
  Tag,
  Smile,
  Meh,
  Frown,
  ShoppingBag,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const CATEGORIES = [
  { value: "electronics", label: "Electronics", color: "#8b5cf6" },
  { value: "laptops", label: "Laptops", color: "#3b82f6" },
  { value: "phones", label: "Mobile Phones", color: "#10b981" },
  { value: "gadgets", label: "Gadgets", color: "#f59e0b" },
  { value: "food", label: "Food & Dining", color: "#FF6B6B" },
  { value: "transport", label: "Transport", color: "#4ECDC4" },
  { value: "shopping", label: "Shopping", color: "#FFD166" },
  { value: "clothing", label: "Clothing", color: "#ef4444" },
  { value: "entertainment", label: "Entertainment", color: "#118AB2" },
  { value: "utilities", label: "Utilities", color: "#073B4C" },
  { value: "health", label: "Health & Fitness", color: "#EF476F" },
  { value: "education", label: "Education", color: "#7209B7" },
  { value: "travel", label: "Travel", color: "#3A86FF" },
  { value: "other", label: "Other", color: "#8AC926" },
]

const EMOTION_OPTIONS = [
  { key: "happy", icon: <Smile className="h-5 w-5" />, label: "Excited" },
  { key: "neutral", icon: <Meh className="h-5 w-5" />, label: "Indifferent" },
  { key: "sad", icon: <Frown className="h-5 w-5" />, label: "Hesitant" },
]

export function PurchaseAdvisor() {
  const { isLoggedIn, dailyBudget, todaySpent, dayRecords } = useAuth()

  const [itemName, setItemName] = useState("")
  const [itemCost, setItemCost] = useState("")
  const [itemCategory, setItemCategory] = useState("")
  const [isNeed, setIsNeed] = useState(true)
  const [urgency, setUrgency] = useState(3)
  const [emotionalValue, setEmotionalValue] = useState("happy")
  const [mlPrediction, setMlPrediction] = useState<MLPrediction | null>(null)
  const [loading, setLoading] = useState(false)
  const [analysisMode, setAnalysisMode] = useState("simple")

  const remaining = dailyBudget - todaySpent
  const cost = Number(itemCost) || 0

  // Build purchase history from day records
  const purchaseHistory = React.useMemo(() => {
    const history: Array<{category: string, amount: number, date: string}> = []
    dayRecords.forEach((record) => {
      record.expenses.forEach((expense) => {
        history.push({
          category: expense.category,
          amount: expense.amount,
          date: record.date,
        })
      })
    })
    return history
  }, [dayRecords])

  // Weekly spending data from real records
  const weeklyData = React.useMemo(() => {
    const days: { day: string; spent: number; budget: number }[] = []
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
        budget: dailyBudget,
      })
    }

    return days
  }, [dayRecords, dailyBudget])

  // Calculate monthly spending
  const userMonthlySpending = React.useMemo(() => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    let total = 0
    dayRecords.forEach((record) => {
      const d = new Date(record.date)
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        total += record.totalSpent
      }
    })
    return total || 45000
  }, [dayRecords])

  const getCurrentMonth = () => {
    const months = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"]
    return months[new Date().getMonth()]
  }

  const handleMlAnalysis = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!itemName || !itemCost) return

    setLoading(true)
    setMlPrediction(null)

    const now = new Date()
    const month = now.getMonth()
    const dayOfMonth = now.getDate()
    const dayOfWeek = now.getDay()

    const features: PurchaseFeatures = {
      itemCost: cost,
      itemCategory: itemCategory || "other",
      itemName,
      isNeed,
      urgency,
      userDailyBudget: dailyBudget,
      userSpentToday: todaySpent,
      userMonthlySpending,
      userSavingsRate: 0.2,
      dayOfMonth,
      dayOfWeek,
      month,
      emotionalValue,
      purchaseHistory,
    }

    const mlModel = new EnhancedMLModel()

    await new Promise((resolve) => setTimeout(resolve, 800))

    const prediction = mlModel.predict(features)
    setMlPrediction(prediction)
    setLoading(false)
  }

  const handleReset = () => {
    setItemName("")
    setItemCost("")
    setItemCategory("")
    setIsNeed(true)
    setUrgency(3)
    setEmotionalValue("happy")
    setMlPrediction(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Brain className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Smart Purchase Advisor</h2>
            <p className="text-sm text-muted-foreground">
              AI-powered recommendations with specific sales information
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Analysis Form & Results */}
        <div className="space-y-6 lg:col-span-2">
          {/* Stats Overview */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="border-border">
              <CardContent className="p-4 text-center">
                <IndianRupee className="mx-auto mb-1 h-4 w-4 text-primary" />
                <p className="text-xs text-muted-foreground">Daily Budget</p>
                <p className="text-lg font-bold text-foreground">
                  {"₹"}{dailyBudget.toLocaleString("en-IN")}
                </p>
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardContent className="p-4 text-center">
                <ShoppingCart className="mx-auto mb-1 h-4 w-4 text-orange-500" />
                <p className="text-xs text-muted-foreground">Spent Today</p>
                <p className="text-lg font-bold text-foreground">
                  {"₹"}{todaySpent.toLocaleString("en-IN")}
                </p>
              </CardContent>
            </Card>
            <Card className={`border ${remaining > 0 ? "border-green-200" : "border-red-200"}`}>
              <CardContent className="p-4 text-center">
                <PiggyBank className={`mx-auto mb-1 h-4 w-4 ${remaining > 0 ? "text-green-600" : "text-red-600"}`} />
                <p className="text-xs text-muted-foreground">Remaining</p>
                <p className={`text-lg font-bold ${remaining > 0 ? "text-green-600" : "text-red-600"}`}>
                  {"₹"}{remaining.toLocaleString("en-IN")}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* ML Analysis Form */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Brain className="h-5 w-5 text-primary" />
                  AI Purchase Analysis
                </CardTitle>
                <Tabs value={analysisMode} onValueChange={setAnalysisMode}>
                  <TabsList className="h-8">
                    <TabsTrigger value="simple" className="px-3 text-xs">Simple</TabsTrigger>
                    <TabsTrigger value="detailed" className="px-3 text-xs">Detailed</TabsTrigger>
                    <TabsTrigger value="pro" className="px-3 text-xs">Pro</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
              <CardDescription>
                Enter purchase details for AI-powered insights with sales recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleMlAnalysis} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="text-foreground">Item Name *</Label>
                    <Input
                      placeholder="e.g. iPhone 15, Nike Shoes"
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-foreground">Cost (₹) *</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="number"
                        placeholder="e.g. 79999"
                        className="pl-9"
                        value={itemCost}
                        onChange={(e) => setItemCost(e.target.value)}
                        min="1"
                        required
                      />
                    </div>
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
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-2">
                    {isNeed ? (
                      <Target className="h-4 w-4 text-green-600" />
                    ) : (
                      <Heart className="h-4 w-4 text-pink-500" />
                    )}
                    <span className="text-sm font-medium text-foreground">
                      {isNeed ? "Essential Need" : "Non-Essential Want"}
                    </span>
                  </div>
                  <Switch
                    checked={!isNeed}
                    onCheckedChange={(checked) => setIsNeed(!checked)}
                  />
                </div>

                {analysisMode !== "simple" && (
                  <Card className="border-dashed">
                    <CardContent className="space-y-4 p-4">
                      <p className="text-sm font-medium text-foreground">Advanced Analysis</p>

                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <Label className="text-foreground">Urgency Level</Label>
                          <span className="text-xs text-muted-foreground">
                            {urgency === 1 && "Can wait months"}
                            {urgency === 2 && "Can wait weeks"}
                            {urgency === 3 && "Within a month"}
                            {urgency === 4 && "Within a week"}
                            {urgency === 5 && "Need immediately"}
                          </span>
                        </div>
                        <Slider
                          value={[urgency]}
                          onValueChange={(value) => setUrgency(value[0])}
                          min={1}
                          max={5}
                          step={1}
                        />
                        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                          <span>Low urgency</span>
                          <span>High urgency</span>
                        </div>
                      </div>

                      <div>
                        <Label className="text-foreground">How do you feel about this purchase?</Label>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {EMOTION_OPTIONS.map(({ key, icon, label }) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setEmotionalValue(key)}
                              className={`flex flex-col items-center justify-center rounded-lg border p-3 transition-all ${
                                emotionalValue === key
                                  ? "scale-105 border-primary bg-primary/5"
                                  : "border-border hover:border-muted-foreground hover:bg-secondary"
                              }`}
                            >
                              {icon}
                              <span className="mt-1 text-xs text-muted-foreground">{label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="flex gap-2">
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        AI Analyzing...
                      </>
                    ) : (
                      <>
                        <Zap className="mr-2 h-4 w-4" />
                        Get Smart Recommendation
                      </>
                    )}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleReset} className="bg-transparent">
                    <RotateCcw className="mr-1 h-4 w-4" />
                    Reset
                  </Button>
                </div>
              </form>

              {/* ML Prediction Result */}
              {mlPrediction && (
                <div className="mt-6 space-y-4">
                  {/* Main verdict */}
                  <div className={`rounded-xl border-2 p-5 ${
                    mlPrediction.shouldBuy
                      ? "border-green-200 bg-green-50"
                      : "border-orange-200 bg-orange-50"
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {mlPrediction.shouldBuy ? (
                          <CheckCircle2 className="h-6 w-6 text-green-600" />
                        ) : (
                          <AlertCircle className="h-6 w-6 text-orange-600" />
                        )}
                        <span className="text-lg font-bold text-foreground">
                          {mlPrediction.shouldBuy ? "AI Says: Buy Now!" : "AI Says: Wait for Sales!"}
                        </span>
                      </div>
                      <Badge variant="outline" className="text-foreground">
                        {Math.round(mlPrediction.confidence * 100)}% Confidence
                      </Badge>
                    </div>

                    <div className="mt-3 flex items-center gap-4">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        {mlPrediction.estimatedPriceTrend === "up" ? (
                          <TrendingUp className="h-4 w-4 text-red-500" />
                        ) : mlPrediction.estimatedPriceTrend === "down" ? (
                          <TrendingDown className="h-4 w-4 text-green-500" />
                        ) : (
                          <span className="text-muted-foreground">{"→"}</span>
                        )}
                        Price trend: {mlPrediction.estimatedPriceTrend}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        Current month: {getCurrentMonth()}
                      </div>
                    </div>
                  </div>

                  {/* AI Reasoning */}
                  <Card>
                    <CardContent className="p-4">
                      <p className="mb-1 text-sm font-semibold text-foreground">
                        AI Reasoning:
                      </p>
                      <p className="text-sm text-muted-foreground">{mlPrediction.reason}</p>
                    </CardContent>
                  </Card>

                  {/* Specific Sales */}
                  {mlPrediction.specificSales && mlPrediction.specificSales.length > 0 && (
                    <Card className="border-primary/20">
                      <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-base text-foreground">
                          <Target className="h-4 w-4 text-primary" />
                          Upcoming Sales for {itemName}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {mlPrediction.specificSales.map((sale, index) => (
                          <div key={index} className="rounded-lg border border-border bg-secondary/30 p-3">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-foreground">{sale.name}</span>
                              <Badge className="bg-green-100 text-green-700">
                                {sale.discounts}
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">{sale.timing}</p>
                            <div className="mt-2 flex flex-wrap gap-1">
                              {sale.bestFor.slice(0, 3).map((item, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                        <p className="text-xs text-muted-foreground">
                          Tip: These sales typically offer the best discounts on electronics
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Savings Potential */}
                  {mlPrediction.waitingSavingsPotential > 0 && (
                    <Card className="border-green-200 bg-green-50/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                          <PiggyBank className="h-5 w-5 text-green-600" />
                          <span className="font-semibold text-foreground">Potential Savings</span>
                        </div>
                        <p className="mt-1 text-lg font-bold text-green-600">
                          Waiting could save you {"₹"}{mlPrediction.waitingSavingsPotential.toLocaleString("en-IN")}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {"That's"} {Math.round((mlPrediction.waitingSavingsPotential / cost) * 100)}% of the item price!
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Alternative Suggestions */}
                  {mlPrediction.alternativeSuggestions && mlPrediction.alternativeSuggestions.length > 0 && (
                    <Card>
                      <CardContent className="p-4">
                        <p className="mb-2 flex items-center gap-2 font-semibold text-foreground">
                          <Lightbulb className="h-4 w-4 text-yellow-500" />
                          Smart Suggestions:
                        </p>
                        <ul className="space-y-1">
                          {mlPrediction.alternativeSuggestions.map((suggestion, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <span className="mt-0.5 text-primary">{"•"}</span>
                              {suggestion}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Charts & Tips */}
        <div className="space-y-6">
          {/* Weekly Spending Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-foreground">Weekly Spending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" fontSize={12} />
                    <YAxis fontSize={12} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip formatter={(value: number) => [`₹${value}`, "Amount"]} />
                    <Bar dataKey="spent" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Sales Calendar */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base text-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                Upcoming Sales ({getCurrentMonth()})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Amazon Great Indian Festival</span>
                  <Badge variant="outline" className="text-xs">Sep-Nov</Badge>
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Flipkart Big Billion Days</span>
                  <Badge variant="outline" className="text-xs">Sep-Oct</Badge>
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Diwali Dhamaka Sales</span>
                  <Badge variant="outline" className="text-xs">Oct-Nov</Badge>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Best months for electronics: September to November
              </p>
            </CardContent>
          </Card>

          {/* AI Insight */}
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Lightbulb className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Electronics Buying Tip</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    For items above ₹10,000, waiting for festival sales can save you{" "}
                    <span className="font-semibold text-primary">30-50%</span>.
                    Set price alerts and track prices 2-3 months before major festivals.
                  </p>
                  <Badge className="mt-2" variant="outline">
                    Best time for electronics: Festive season
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 gap-3">
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Tag className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">Specific Sales Info</p>
                  <p className="text-xs text-muted-foreground">Get exact sale names with discount ranges</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Calendar className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-foreground">Timing Recommendations</p>
                  <p className="text-xs text-muted-foreground">Know when to buy based on upcoming sales</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <PiggyBank className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-sm font-medium text-foreground">Savings Potential</p>
                  <p className="text-xs text-muted-foreground">See exact savings by waiting for the right sale</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
