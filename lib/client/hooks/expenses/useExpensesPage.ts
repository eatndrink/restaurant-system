import type { Expense, ExpenseCategory } from '@/lib/shared/types'

import { useState, useMemo } from 'react'

function getLocalDateStr() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function useExpensesPage({
  expenses,
  categories,
}: {
  expenses: Expense[] | undefined
  categories: ExpenseCategory[] | undefined
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('ALL')
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateStr)

  const filteredExpenses = useMemo(() => {
    if (!expenses) return []

    return expenses.filter((expense) => {
      if (selectedCategory !== 'ALL' && expense.categoryId !== selectedCategory) return false
      if (selectedPaymentMethod !== 'ALL' && expense.paymentMethod !== selectedPaymentMethod) return false
      return true
    })
  }, [expenses, selectedCategory, selectedPaymentMethod])

  const todayTotal = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => sum + e.amount, 0)
  }, [filteredExpenses])

  const activeCategories = useMemo(() => {
    return (categories || []).filter((c) => c.isActive)
  }, [categories])

  return {
    selectedCategory,
    setSelectedCategory,
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    selectedDate,
    setSelectedDate,
    filteredExpenses,
    todayTotal,
    activeCategories,
  }
}
