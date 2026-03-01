"use client"

import type { Product } from "@/lib/shared/types/product.types"

import { Card, CardBody, CardFooter } from "@heroui/card"
import { Chip } from "@heroui/chip"
import { CurrencyDollarIcon } from "@phosphor-icons/react"

interface ProductCardProps {
  product: Product
  onClick: (product: Product) => void
}

function formatPrice(product: Product): string {
  if (product.variants.length === 0) return '—'
  if (product.variants.length === 1) return `Rs. ${product.variants[0].price.toFixed(2)}`
  const minPrice = Math.min(...product.variants.map((v) => v.price))
  return `From Rs. ${minPrice.toFixed(2)}`
}

export function ProductCard({ product, onClick }: ProductCardProps) {
  return (
    <Card
      isPressable
      onPress={() => onClick(product)}
      className="h-full border-none shadow-sm hover:shadow-md transition-shadow"
      radius="lg"
    >
      <CardBody className="flex flex-col items-center justify-center py-6 gap-2">
        {product.image ? (
          <div className="w-16 h-16 rounded-xl bg-default-100 overflow-hidden mb-1">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-16 h-16 rounded-xl bg-default-100 flex items-center justify-center mb-1">
            <span className="text-2xl font-bold text-default-300">
              {product.name.charAt(0)}
            </span>
          </div>
        )}
        <h3 className="text-sm font-bold text-default-900 text-center line-clamp-2">
          {product.name}
        </h3>
        <Chip
          variant="flat"
          size="sm"
          color="default"
          classNames={{
            base: "px-2",
            content: "text-xs"
          }}
        >
          {product.categoryName}
        </Chip>
        <div className="flex items-center gap-1 text-default-600">
          <CurrencyDollarIcon size={14} weight="bold" />
          <span className="text-sm font-semibold">{formatPrice(product)}</span>
        </div>
      </CardBody>
      <CardFooter className="justify-center border-t border-default-100 bg-default-50/50 p-2.5">
        <Chip
          color={product.isAvailable ? "success" : "danger"}
          variant="flat"
          size="sm"
          classNames={{
            base: "font-semibold px-2",
            content: "text-xs"
          }}
        >
          {product.isAvailable ? "Available" : "Unavailable"}
        </Chip>
      </CardFooter>
    </Card>
  )
}
