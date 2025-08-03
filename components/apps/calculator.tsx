"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

export default function Calculator() {
  const [display, setDisplay] = useState("0")
  const [firstOperand, setFirstOperand] = useState<number | null>(null)
  const [operator, setOperator] = useState<string | null>(null)
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false)

  const inputDigit = (digit: string) => {
    if (waitingForSecondOperand) {
      setDisplay(digit)
      setWaitingForSecondOperand(false)
    } else {
      setDisplay(display === "0" ? digit : display + digit)
    }
  }

  const inputDecimal = () => {
    if (waitingForSecondOperand) {
      setDisplay("0.")
      setWaitingForSecondOperand(false)
      return
    }

    if (!display.includes(".")) {
      setDisplay(display + ".")
    }
  }

  const clearDisplay = () => {
    setDisplay("0")
    setFirstOperand(null)
    setOperator(null)
    setWaitingForSecondOperand(false)
  }

  const toggleSign = () => {
    setDisplay(String(-Number.parseFloat(display)))
  }

  const inputPercent = () => {
    const value = Number.parseFloat(display)
    setDisplay(String(value / 100))
  }

  const handleOperator = (nextOperator: string) => {
    const inputValue = Number.parseFloat(display)

    if (firstOperand === null) {
      setFirstOperand(inputValue)
    } else if (operator) {
      const result = performCalculation(operator, firstOperand, inputValue)
      setDisplay(String(result))
      setFirstOperand(result)
    }

    setWaitingForSecondOperand(true)
    setOperator(nextOperator)
  }

  const performCalculation = (op: string, first: number, second: number): number => {
    switch (op) {
      case "+":
        return first + second
      case "-":
        return first - second
      case "*":
        return first * second
      case "/":
        return first / second
      default:
        return second
    }
  }

  const handleEquals = () => {
    if (firstOperand === null || operator === null) {
      return
    }

    const inputValue = Number.parseFloat(display)
    const result = performCalculation(operator, firstOperand, inputValue)

    setDisplay(String(result))
    setFirstOperand(result)
    setOperator(null)
    setWaitingForSecondOperand(true)
  }

  return (
    <div className="h-full flex flex-col bg-gray-900 p-4">
      <div className="bg-gray-800 p-4 rounded-lg mb-4">
        <div className="text-right text-3xl font-mono text-white overflow-hidden">{display}</div>
      </div>

      <div className="grid grid-cols-4 gap-2 flex-1">
        <Button variant="outline" className="bg-gray-700 hover:bg-gray-600 text-white" onClick={() => clearDisplay()}>
          C
        </Button>
        <Button variant="outline" className="bg-gray-700 hover:bg-gray-600 text-white" onClick={() => toggleSign()}>
          +/-
        </Button>
        <Button variant="outline" className="bg-gray-700 hover:bg-gray-600 text-white" onClick={() => inputPercent()}>
          %
        </Button>
        <Button
          variant="outline"
          className="bg-orange-600 hover:bg-orange-500 text-white"
          onClick={() => handleOperator("/")}
        >
          ÷
        </Button>

        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDigit("7")}>
          7
        </Button>
        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDigit("8")}>
          8
        </Button>
        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDigit("9")}>
          9
        </Button>
        <Button
          variant="outline"
          className="bg-orange-600 hover:bg-orange-500 text-white"
          onClick={() => handleOperator("*")}
        >
          ×
        </Button>

        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDigit("4")}>
          4
        </Button>
        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDigit("5")}>
          5
        </Button>
        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDigit("6")}>
          6
        </Button>
        <Button
          variant="outline"
          className="bg-orange-600 hover:bg-orange-500 text-white"
          onClick={() => handleOperator("-")}
        >
          -
        </Button>

        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDigit("1")}>
          1
        </Button>
        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDigit("2")}>
          2
        </Button>
        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDigit("3")}>
          3
        </Button>
        <Button
          variant="outline"
          className="bg-orange-600 hover:bg-orange-500 text-white"
          onClick={() => handleOperator("+")}
        >
          +
        </Button>

        <Button
          variant="outline"
          className="bg-gray-600 hover:bg-gray-500 text-white col-span-2"
          onClick={() => inputDigit("0")}
        >
          0
        </Button>
        <Button variant="outline" className="bg-gray-600 hover:bg-gray-500 text-white" onClick={() => inputDecimal()}>
          .
        </Button>
        <Button
          variant="outline"
          className="bg-orange-600 hover:bg-orange-500 text-white"
          onClick={() => handleEquals()}
        >
          =
        </Button>
      </div>
    </div>
  )
}
