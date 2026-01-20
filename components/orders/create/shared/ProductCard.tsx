"use client"

import type { Product } from "@/lib/shared/types/product.types"

import { Card, CardBody } from "@heroui/card"
import { Chip } from "@heroui/chip"
import { CheckCircle, XCircle } from "@phosphor-icons/react"
import { cn } from "@heroui/theme"
import Image from "next/image"


interface ProductCardProps {
  product: Product
  onAdd: () => void
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <Card
      isPressable
      isDisabled={!product.isAvailable}
      onPress={product.isAvailable ? onAdd : undefined}
      radius="lg"
      shadow="sm"
      classNames={{
        base: cn(
          "transition-all duration-200",
          product.isAvailable
            ? "hover:shadow-md hover:scale-[1.02] cursor-pointer"
            : "opacity-60 cursor-not-allowed"
        ),
      }}
    >
      <CardBody className="p-0">
        {/* Product Image */}
        <div className="relative w-full aspect-square bg-default-100 overflow-hidden rounded-t-lg">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full text-default-300">
              <span className="text-4xl">🍽️</span>
            </div>
          )}

          {/* Availability Badge */}
          <div className="absolute top-2 right-2">
            {product.isAvailable ? (
              <Chip
                size="sm"
                variant="flat"
                color="success"
                startContent={<CheckCircle size={14} weight="fill" />}
              >
                Available
              </Chip>
            ) : (
              <Chip
                size="sm"
                variant="flat"
                color="danger"
                startContent={<XCircle size={14} weight="fill" />}
              >
                Not Available
              </Chip>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="p-3 space-y-2">
          <div>
            <h4 className="font-semibold text-sm line-clamp-1">{product.name}</h4>
            {product.description && (
              <p className="text-xs text-default-500 line-clamp-2 mt-0.5">
                {product.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-primary font-bold">
              ${product.price.toFixed(2)}
            </span>
            {product.stockQuantity !== null && product.stockQuantity !== undefined && (
              <span className="text-xs text-default-400">
                Stock: {product.stockQuantity}
              </span>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
