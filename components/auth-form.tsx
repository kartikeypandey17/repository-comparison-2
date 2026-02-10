"use client"

import React from "react"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, UserPlus, LogIn, IndianRupee, HeartPulse } from "lucide-react"

export function AuthForm() {
  const { login, signup } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("login")

  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  const [signupEmail, setSignupEmail] = useState("")
  const [signupPassword, setSignupPassword] = useState("")
  const [monthlyIncome, setMonthlyIncome] = useState("")
  const [fixedExpenses, setFixedExpenses] = useState("")
  const [enableEmergency, setEnableEmergency] = useState(false)
  const [emergencyMedicalSavings, setEmergencyMedicalSavings] = useState("")
  const [savingsGoal, setSavingsGoal] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    await new Promise((r) => setTimeout(r, 800))

    const success = login(loginEmail, loginPassword)
    if (!success) {
      setError("Invalid email or password. Please try again.")
    }
    setIsLoading(false)
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!signupEmail || !signupPassword || !monthlyIncome) {
      setError("Please fill in all required fields.")
      return
    }

    setIsLoading(true)
    await new Promise((r) => setTimeout(r, 800))

    const success = signup(
      signupEmail,
      signupPassword,
      Number(monthlyIncome),
      Number(fixedExpenses) || 0,
      enableEmergency ? Number(emergencyMedicalSavings) || 0 : 0,
      Number(savingsGoal) || 0
    )

    if (!success) {
      setError("An account with this email already exists.")
    }
    setIsLoading(false)
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl text-foreground">
          Welcome to SaveWise
        </CardTitle>
        <CardDescription>
          Sign in to track your budget and build your saving streaks
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4 pt-4">
              <div>
                <Label className="text-foreground">Email</Label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label className="text-foreground">Password</Label>
                <Input
                  type="password"
                  placeholder="Enter password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>

              {error && activeTab === "login" && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="mr-2 h-4 w-4" />
                )}
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={handleSignup} className="space-y-4 pt-4">
              <div>
                <Label className="text-foreground">Email</Label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label className="text-foreground">Password</Label>
                <Input
                  type="password"
                  placeholder="Create password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label className="text-foreground">
                  <IndianRupee className="mb-0.5 mr-1 inline h-3 w-3" />
                  Monthly Income (required)
                </Label>
                <div className="relative mt-1">
                  <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="e.g. 30000"
                    className="pl-9"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <Label className="text-foreground">Fixed Expenses</Label>
                <div className="relative mt-1">
                  <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="e.g. 10000"
                    className="pl-9"
                    value={fixedExpenses}
                    onChange={(e) => setFixedExpenses(e.target.value)}
                  />
                </div>
              </div>

              {/* Emergency Medical Savings */}
              <div className="rounded-lg border border-border p-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={enableEmergency}
                    onCheckedChange={(checked) => {
                      setEnableEmergency(checked === true)
                      if (!checked) setEmergencyMedicalSavings("")
                    }}
                  />
                  <Label className="flex items-center gap-1 text-foreground">
                    <HeartPulse className="h-4 w-4 text-destructive" />
                    Emergency Medical Savings
                  </Label>
                </div>
                <div className="relative mt-2">
                  <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="e.g. 2000"
                    className="pl-9"
                    value={emergencyMedicalSavings}
                    onChange={(e) => setEmergencyMedicalSavings(e.target.value)}
                    disabled={!enableEmergency}
                    min="0"
                  />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  This amount will be deducted from your daily budget for medical emergencies.
                </p>
              </div>

              <div>
                <Label className="text-foreground">Savings Goal</Label>
                <div className="relative mt-1">
                  <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="e.g. 5000"
                    className="pl-9"
                    value={savingsGoal}
                    onChange={(e) => setSavingsGoal(e.target.value)}
                  />
                </div>
              </div>

              {error && activeTab === "signup" && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="mr-2 h-4 w-4" />
                )}
                {isLoading ? "Creating account..." : "Create Account"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
