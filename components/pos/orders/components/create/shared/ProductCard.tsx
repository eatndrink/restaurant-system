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
  isFocused?: boolean
}

export function ProductCard({ product, onAdd, isFocused }: ProductCardProps) {
  return (
    <Card
      isPressable
      isDisabled={!product.isAvailable}
      onPress={product.isAvailable ? onAdd : undefined}
      radius="lg"
      shadow="sm"
      classNames={{
        base: cn(
          "transition-all duration-200 h-full",
          product.isAvailable
            ? "hover:shadow-md hover:scale-[1.02] cursor-pointer"
            : "opacity-60 cursor-not-allowed",
          isFocused && "ring-2 ring-primary scale-[1.02] shadow-md"
        ),
      }}
    >
      <CardBody className="p-0 flex flex-col h-full">
        {/* Product Image */}
        <div className="relative w-full aspect-square bg-default-100 overflow-hidden rounded-t-lg flex-shrink-0">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full text-default-300">
              <span className="text-2xl">🍽️</span>
            </div>
          )}

          {/* Availability Badge */}
          <div className="absolute top-1 right-1">
            {product.isAvailable ? (
              <Chip
                size="sm"
                variant="flat"
                color="success"
                startContent={<CheckCircle size={10} weight="fill" />}
                classNames={{
                  base: "h-5 px-1",
                  content: "text-xs px-0.5"
                }}
              >
                Available
              </Chip>
            ) : (
              <Chip
                size="sm"
                variant="flat"
                color="danger"
                startContent={<XCircle size={10} weight="fill" />}
                classNames={{
                  base: "h-5 px-1",
                  content: "text-xs px-0.5"
                }}
              >
                Unavailable
              </Chip>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="p-1.5 space-y-0.5 flex-grow flex flex-col justify-between">
          <div className="min-h-0">
            <h4 className="font-semibold text-xs line-clamp-1 leading-tight">{product.name}</h4>
            {product.description && (
              <p className="text-xs text-default-500 line-clamp-1 mt-0.5 leading-tight">
                {product.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between mt-auto pt-0.5">
            <span className="text-primary font-bold text-xs">
              {product.variants.length === 1
                ? `$${product.variants[0].price.toFixed(2)}`
                : product.variants.length > 1
                  ? `From $${Math.min(...product.variants.map(v => v.price)).toFixed(2)}`
                  : ''}
            </span>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
