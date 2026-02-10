// ==================== ENHANCED ML PREDICTION ENGINE ====================

export interface PurchaseFeatures {
  itemCost: number
  itemCategory: string
  itemName: string
  isNeed: boolean
  urgency: number
  userDailyBudget: number
  userSpentToday: number
  userMonthlySpending: number
  userSavingsRate: number
  dayOfMonth: number
  dayOfWeek: number
  month: number
  emotionalValue: string
  purchaseHistory: Array<{category: string, amount: number, date: string}>
}

export interface MLPrediction {
  shouldBuy: boolean
  confidence: number
  reason: string
  bestTimeToBuy: string
  alternativeSuggestions: string[]
  specificSales: Array<{name: string, timing: string, discounts: string, bestFor: string[]}>
  estimatedPriceTrend: string
  waitingSavingsPotential: number
  scoreDetails: {
    baseScore: number
    budgetFactor: number
    spendingFactor: number
    categoryWeight: number
  }
}

export class EnhancedMLModel {
  private categoryWeights: Record<string, number> = {
    'electronics': 0.8,
    'laptops': 0.8,
    'phones': 0.8,
    'gadgets': 0.8,
    'food': 0.9,
    'transport': 0.8,
    'shopping': 0.4,
    'clothing': 0.5,
    'entertainment': 0.5,
    'utilities': 0.95,
    'health': 0.9,
    'education': 0.7,
    'travel': 0.6,
    'other': 0.5
  }

  private salesDatabase: Record<string, Array<{
    name: string
    months: number[]
    discounts: string
    bestFor: string[]
    timing: string
  }>> = {
    electronics: [
      {
        name: "Amazon Great Indian Festival",
        months: [9, 10, 11],
        discounts: "40-70%",
        bestFor: ["Smartphones", "Laptops", "TVs", "Headphones"],
        timing: "Usually starts in late September"
      },
      {
        name: "Flipkart Big Billion Days",
        months: [9, 10],
        discounts: "50-80%",
        bestFor: ["Mobile Phones", "Electronics", "Home Appliances"],
        timing: "Early October"
      },
      {
        name: "Myntra End of Reason Sale",
        months: [1, 6, 12],
        discounts: "40-60%",
        bestFor: ["Fashion Electronics", "Wearables"],
        timing: "January, June, December"
      },
      {
        name: "Croma Mega Savings Festival",
        months: [8, 9, 10],
        discounts: "35-65%",
        bestFor: ["Home Appliances", "Kitchen Electronics"],
        timing: "August to October"
      },
      {
        name: "Reliance Digital Shopping Festival",
        months: [7, 8],
        discounts: "30-50%",
        bestFor: ["TVs", "Refrigerators", "ACs"],
        timing: "July-August"
      },
      {
        name: "Diwali Dhamaka Sales",
        months: [10, 11],
        discounts: "40-70%",
        bestFor: ["All Electronics"],
        timing: "October-November (Diwali season)"
      },
      {
        name: "Republic Day Sales",
        months: [0, 1],
        discounts: "30-60%",
        bestFor: ["Laptops", "Mobile Phones"],
        timing: "Late January"
      },
      {
        name: "Independence Day Sales",
        months: [7, 8],
        discounts: "35-65%",
        bestFor: ["TVs", "Home Appliances"],
        timing: "August 15th week"
      },
      {
        name: "Back to College Sale",
        months: [5, 6, 7],
        discounts: "25-50%",
        bestFor: ["Laptops", "Tablets", "Accessories"],
        timing: "June to August"
      },
      {
        name: "New Year Clearance Sale",
        months: [11, 0],
        discounts: "40-70%",
        bestFor: ["Previous Year Models", "Display Pieces"],
        timing: "December to January"
      }
    ],
    clothing: [
      { name: "Myntra End of Reason Sale", months: [1, 6, 12], discounts: "60-80%", bestFor: ["Clothing", "Fashion"], timing: "January, June, December" },
      { name: "Amazon Fashion Sale", months: [3, 9], discounts: "50-70%", bestFor: ["Apparel", "Footwear"], timing: "March, September" }
    ]
  }

  private priceTrends: Record<string, { trend: string, bestTime: string, discountChance: number }> = {
    'electronics': { trend: 'down', bestTime: 'Festive Season', discountChance: 0.3 },
    'laptops': { trend: 'down', bestTime: 'Back to School', discountChance: 0.35 },
    'phones': { trend: 'down', bestTime: 'Festive Sales', discountChance: 0.4 },
    'gadgets': { trend: 'down', bestTime: 'Holiday Season', discountChance: 0.25 },
    'food': { trend: 'up', bestTime: 'Weekdays', discountChance: 0.1 },
    'transport': { trend: 'stable', bestTime: 'Off-peak', discountChance: 0.05 },
    'shopping': { trend: 'down', bestTime: 'Sale seasons', discountChance: 0.3 },
    'clothing': { trend: 'variable', bestTime: 'End of Season', discountChance: 0.4 },
    'entertainment': { trend: 'stable', bestTime: 'Weekdays', discountChance: 0.2 },
    'health': { trend: 'up', bestTime: 'All', discountChance: 0.05 }
  }

  private seasonalFactors: Record<string, number> = {
    'winter': 1.1,
    'spring': 1.0,
    'summer': 1.2,
    'autumn': 0.9
  }

  private emotionalFactors: Record<string, number> = {
    'happy': 1.3,
    'neutral': 1.0,
    'sad': 0.8
  }

  private getSeason(month: number): string {
    if (month >= 2 && month <= 4) return 'spring'
    if (month >= 5 && month <= 7) return 'summer'
    if (month >= 8 && month <= 10) return 'autumn'
    return 'winter'
  }

  private getUpcomingSales(category: string, currentMonth: number) {
    const categorySales = this.salesDatabase[category]
    if (!categorySales) return []

    const upcomingMonths = [currentMonth, (currentMonth + 1) % 12, (currentMonth + 2) % 12, (currentMonth + 3) % 12]
    return categorySales.filter(sale => {
      return sale.months.some(month => upcomingMonths.includes(month))
    })
  }

  private getBestSaleForNow(category: string, currentMonth: number) {
    const upcomingSales = this.getUpcomingSales(category, currentMonth)
    if (upcomingSales.length === 0) return null

    const currentSale = upcomingSales.find(sale => sale.months.includes(currentMonth))
    return currentSale || upcomingSales[0]
  }

  private isElectronicsItem(itemName: string, category: string): boolean {
    const electronicsKeywords = ['laptop', 'phone', 'smartphone', 'tv', 'television', 'headphone', 'earphone', 'tablet',
      'camera', 'drone', 'gaming', 'console', 'playstation', 'xbox', 'monitor', 'printer', 'router', 'speaker',
      'watch', 'smartwatch', 'macbook', 'iphone', 'samsung', 'oneplus', 'xiaomi', 'realme', 'oppo', 'vivo']

    const itemLower = itemName.toLowerCase()
    const categoryLower = category.toLowerCase()

    return electronicsKeywords.some(keyword =>
      itemLower.includes(keyword) || categoryLower.includes(keyword) ||
      categoryLower.includes('electronic')
    )
  }

  private calculateFeatures(features: PurchaseFeatures) {
    const remainingBudget = features.userDailyBudget - features.userSpentToday
    const budgetRatio = remainingBudget / features.userDailyBudget
    const costRatio = features.itemCost / remainingBudget
    const monthlyBudget = features.userMonthlySpending * 30
    const monthlySpendingRatio = features.userMonthlySpending / monthlyBudget

    const categoryWeight = this.categoryWeights[features.itemCategory] || 0.5
    const urgencyFactor = 1 - (features.urgency / 10)
    const needFactor = features.isNeed ? 1.5 : 0.8
    const season = this.getSeason(features.month)
    const seasonFactor = this.seasonalFactors[season] || 1.0
    const emotionalFactor = this.emotionalFactors[features.emotionalValue] || 1.0

    const categorySpending = features.purchaseHistory
      .filter(exp => exp.category === features.itemCategory)
      .reduce((sum, exp) => sum + exp.amount, 0)

    const spendingHabitScore = categorySpending > 10000 ? 0.7 : 1.0

    return {
      budgetRatio,
      costRatio,
      monthlySpendingRatio,
      categoryWeight,
      urgencyFactor,
      needFactor,
      seasonFactor,
      emotionalFactor,
      spendingHabitScore,
      remainingBudget,
      season,
      isElectronics: this.isElectronicsItem(features.itemName, features.itemCategory)
    }
  }

  predict(features: PurchaseFeatures): MLPrediction {
    const calculated = this.calculateFeatures(features)

    let baseScore = 0

    const budgetFactor = Math.max(0, 1 - calculated.costRatio)
    baseScore += budgetFactor * 0.3

    const spendingFactor = Math.max(0, 1 - calculated.monthlySpendingRatio)
    baseScore += spendingFactor * 0.2

    baseScore += calculated.categoryWeight * 0.15
    baseScore += calculated.urgencyFactor * 0.1
    baseScore += calculated.needFactor * 0.1
    baseScore += calculated.seasonFactor * 0.05
    baseScore += calculated.emotionalFactor * 0.05
    baseScore += calculated.spendingHabitScore * 0.05

    const trendInfo = this.priceTrends[features.itemCategory] || { trend: 'stable', discountChance: 0.1, bestTime: 'Anytime' }
    const trendScore = trendInfo.trend === 'down' ? 1.2 : trendInfo.trend === 'up' ? 0.8 : 1.0
    baseScore *= trendScore

    const shouldBuy = baseScore > 0.65
    const confidence = Math.min(0.95, Math.abs(baseScore - 0.5) * 2)

    const reason = this.generateReason(features, calculated)
    const bestTime = this.suggestBestTime(features, calculated)
    const alternatives = this.suggestAlternatives(features, calculated)
    const specificSales = this.getSpecificSalesRecommendation(features, calculated)

    return {
      shouldBuy,
      confidence: Math.round(confidence * 100) / 100,
      reason,
      bestTimeToBuy: bestTime,
      alternativeSuggestions: alternatives,
      specificSales,
      estimatedPriceTrend: trendInfo.trend,
      waitingSavingsPotential: this.calculateSavingsPotential(features, calculated),
      scoreDetails: {
        baseScore: Math.round(baseScore * 100) / 100,
        budgetFactor: Math.round(budgetFactor * 100) / 100,
        spendingFactor: Math.round(spendingFactor * 100) / 100,
        categoryWeight: Math.round(calculated.categoryWeight * 100) / 100
      }
    }
  }

  private generateReason(features: PurchaseFeatures, calculated: { costRatio: number; remainingBudget: number; isElectronics: boolean }): string {
    const reasons: string[] = []

    if (calculated.costRatio > 1) {
      reasons.push(`This would exceed your remaining budget by ₹${features.itemCost - calculated.remainingBudget}`)
    } else if (calculated.costRatio > 0.5) {
      reasons.push(`This uses ${Math.round(calculated.costRatio * 100)}% of your remaining budget`)
    } else {
      reasons.push('Fits comfortably within your budget')
    }

    if (!features.isNeed) {
      reasons.push('Categorized as a non-essential want')
    }

    if (features.urgency < 3) {
      reasons.push('Low urgency suggests you can wait')
    }

    const trendInfo = this.priceTrends[features.itemCategory]
    if (trendInfo) {
      if (trendInfo.trend === 'down') {
        reasons.push('Prices for this category are trending downward')
      } else if (trendInfo.trend === 'up') {
        reasons.push('Prices are increasing, consider buying soon')
      }
    }

    if (calculated.isElectronics && features.itemCost > 10000) {
      reasons.push('Expensive electronics often have major discounts during festive sales')
    }

    return reasons.join('. ') + '.'
  }

  private suggestBestTime(features: PurchaseFeatures, calculated: { isElectronics: boolean }): string {
    if (calculated.isElectronics && features.itemCost > 10000) {
      const bestSale = this.getBestSaleForNow('electronics', features.month)
      if (bestSale) {
        return `${bestSale.name} (${bestSale.timing}) - Discounts: ${bestSale.discounts}`
      }
    }

    const trendInfo = this.priceTrends[features.itemCategory]
    if (!trendInfo) return 'Anytime'

    const month = new Date().getMonth()

    if (features.itemCategory === 'electronics' && month >= 9 && month <= 11) {
      return 'Holiday sales (Oct-Nov) are best for electronics'
    } else if (features.itemCategory === 'clothing' && (month >= 5 && month <= 7)) {
      return 'Summer clearance sales'
    }

    return trendInfo.bestTime
  }

  private getSpecificSalesRecommendation(features: PurchaseFeatures, calculated: { isElectronics: boolean }) {
    if (!calculated.isElectronics || features.itemCost < 5000) {
      return []
    }

    const currentMonth = features.month
    const upcomingSales = this.getUpcomingSales('electronics', currentMonth)

    const itemLower = features.itemName.toLowerCase()
    const relevantSales = upcomingSales.filter(sale => {
      if (sale.bestFor.some(category => itemLower.includes(category.toLowerCase()))) {
        return true
      }
      if (features.itemCost > 10000) {
        return sale.bestFor.includes("All Electronics") ||
          sale.bestFor.some(cat => cat.toLowerCase().includes('electronic'))
      }
      return false
    })

    return relevantSales.slice(0, 3)
  }

  private suggestAlternatives(features: PurchaseFeatures, calculated: { costRatio: number; isElectronics: boolean }): string[] {
    const alternatives: string[] = []

    if (features.itemCost > 10000 && !features.isNeed) {
      alternatives.push('Consider saving for this item over the next few months')
    }

    if (calculated.costRatio > 0.7) {
      alternatives.push('Look for cheaper alternatives or wait for discounts')
    }

    if (calculated.isElectronics) {
      alternatives.push('Check refurbished or previous generation models')
      alternatives.push('Consider EMI options if available')

      if (features.itemCost > 15000) {
        alternatives.push('Wait for upcoming festival sales for better deals')
      }
    }

    if (!features.isNeed && features.urgency < 3) {
      alternatives.push('Use the 30-day rule: wait 30 days before deciding')
    }

    if (calculated.isElectronics && features.itemCost > 20000) {
      alternatives.push('Check corporate/store employee discounts')
      alternatives.push('Look for credit card exclusive offers')
    }

    return alternatives.slice(0, 4)
  }

  private calculateSavingsPotential(features: PurchaseFeatures, calculated: { isElectronics: boolean }): number {
    if (features.isNeed || features.urgency >= 4) return 0

    let potential = 0

    const trendInfo = this.priceTrends[features.itemCategory]
    const baseDiscount = trendInfo?.discountChance || 0.1

    if (calculated.isElectronics) {
      potential = features.itemCost * (baseDiscount + 0.15)

      if (features.itemCost > 20000) {
        potential *= 1.3
      } else if (features.itemCost > 10000) {
        potential *= 1.2
      }
    } else {
      potential = features.itemCost * baseDiscount
    }

    const month = new Date().getMonth()
    if (month >= 9 && month <= 11) {
      potential *= 1.5
    } else if (month === 0 || month === 6) {
      potential *= 1.3
    }

    return Math.round(potential / 100) * 100
  }
}
