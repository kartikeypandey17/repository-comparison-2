"use client"

import { useState, useEffect } from "react"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { Navbar } from "@/components/navbar"
import { BudgetTracker } from "@/components/budget-tracker"
import { PurchaseAdvisor } from "@/components/purchase-advisor"
import { AuthForm } from "@/components/auth-form"
import { UserProfile } from "@/components/user-profile"
import { Wallet, TrendingUp, Shield, Brain } from "lucide-react"

function AuthLandingPage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Hero Section */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className={`w-full max-w-5xl transition-all duration-700 ${mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
          {/* Logo & Tagline */}
          <div className="mb-10 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg">
              <Wallet className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Welcome to SaveWise
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-pretty text-lg text-muted-foreground">
              Your smart personal finance companion. Track spending, build saving habits, and get AI-powered purchase advice.
            </p>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-2">
            {/* Left: Feature highlights */}
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: TrendingUp,
                    title: "Budget Tracker",
                    desc: "Track daily expenses and stay within your budget with visual progress indicators.",
                  },
                  {
                    icon: Brain,
                    title: "AI Purchase Advisor",
                    desc: "Get ML-powered recommendations on whether to buy now or wait for sales.",
                  },
                  {
                    icon: Shield,
                    title: "Emergency Savings",
                    desc: "Automatically set aside funds for medical emergencies and unexpected expenses.",
                  },
                  {
                    icon: Wallet,
                    title: "Saving Streaks",
                    desc: "Build daily saving streaks to develop better financial habits over time.",
                  },
                ].map((feature) => (
                  <div
                    key={feature.title}
                    className="rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
                  >
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <feature.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{feature.desc}</p>
                  </div>
                ))}
              </div>
              <p className="text-center text-xs text-muted-foreground lg:text-left">
                Built for students. Privacy-focused. Your data stays on your device.
              </p>
            </div>

            {/* Right: Auth Form */}
            <div>
              <AuthForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function DashboardContent() {
  const { isLoggedIn } = useAuth()
  const [activeSection, setActiveSection] = useState("budget")

  // Redirect section logic
  const currentSection = () => {
    if (activeSection === "auth" && isLoggedIn) return "budget"
    if (activeSection === "profile" && !isLoggedIn) return "auth"
    return activeSection
  }

  const section = currentSection()

  // If not logged in, show the landing auth page
  if (!isLoggedIn) {
    return <AuthLandingPage />
  }

  // Logged in: show the dashboard
  return (
    <div className="min-h-screen bg-background">
      <Navbar activeSection={activeSection} onSectionChange={setActiveSection} />

      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Budget Tracker - full width with sidebar profile summary */}
        {section === "budget" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <BudgetTracker />
            </div>
            <div className="lg:col-span-1">
              <UserProfile />
            </div>
          </div>
        )}

        {/* Purchase Advisor - full width */}
        {section === "purchase-advisor" && <PurchaseAdvisor />}

        {/* Profile - full width */}
        {section === "profile" && (
          <div className="mx-auto max-w-2xl">
            <UserProfile />
          </div>
        )}
      </div>

      <div className="py-4 text-center">
        <p className="text-xs text-muted-foreground">
          SaveWise - Your smart personal finance companion. Built with care for better saving habits.
        </p>
      </div>
    </div>
  )
}

export default function Page() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  )
}
