'use client'

import React, { useState, useCallback } from 'react'
import { Button } from '@heroui/button'
import { Input } from '@heroui/input'
import {
  PlusIcon as Plus,
  MagnifyingGlassIcon as Search,
} from '@phosphor-icons/react'

import OutletCardsSection from './components/outlet-cards-section'
import AddOutletModal from './components/add-outlet-modal'
import EditOutletModal from './components/edit-outlet-modal'
import OutletSettingsModal from './components/outlet-settings-modal'
import TenantConfirmationModals from './components/tenant-confirmation-modals'

import { PermissionGate } from '@/components/auth/PermissionGate'
import { PermissionDeniedState } from '@/components/auth/PermissionDeniedState'
import { useTenants, useDisableTenant } from '@/lib/client/queries/tenant.query'

export default function TenantsManagementPage() {
  return (
    <PermissionGate
      permission="outlets.manage"
      fallback={
        <PermissionDeniedState
          title="Outlets unavailable"
          description="You need outlet management access to view and manage outlets."
        />
      }
    >
      <TenantsManagementPageContent />
    </PermissionGate>
  )
}

function TenantsManagementPageContent() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTenant, setSelectedTenant] = useState<any>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false)

  const [confirmAction, setConfirmAction] = useState<{
    type: 'disable' | null
    tenant: any | null
  }>({ type: null, tenant: null })

  const disableTenantMutation = useDisableTenant()

  const handleCreateTenant = useCallback(() => {
    setIsAddModalOpen(true)
  }, [])

  const handleEditTenant = useCallback((tenant: any) => {
    setSelectedTenant(tenant)
    setIsEditModalOpen(true)
  }, [])

  const handleTenantSettings = useCallback((tenant: any) => {
    setSelectedTenant(tenant)
    setIsSettingsModalOpen(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setIsAddModalOpen(false)
    setIsEditModalOpen(false)
    setIsSettingsModalOpen(false)
    setSelectedTenant(null)
  }, [])

  const handleModalSuccess = useCallback(() => {
    setIsAddModalOpen(false)
    setIsEditModalOpen(false)
    setIsSettingsModalOpen(false)
    setSelectedTenant(null)
  }, [])

  const handleDisableTenantClick = useCallback((tenant: any) => {
    setConfirmAction({ type: 'disable', tenant })
  }, [])

  const handleConfirmedDisableTenant = useCallback(async () => {
    const tenant = confirmAction.tenant!
    await disableTenantMutation.mutateAsync(tenant.id)
    setConfirmAction({ type: null, tenant: null })
  }, [confirmAction.tenant, disableTenantMutation])

  const handleCancelConfirmation = useCallback(() => {
    setConfirmAction({ type: null, tenant: null })
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Outlet Management</h1>
          <p className="text-default-500 mt-1">
            Manage restaurant outlets and their settings
          </p>
        </div>
        <Button
          color="primary"
          startContent={<Plus size={20} />}
          onPress={handleCreateTenant}
        >
          Create Outlet
        </Button>
      </div>

      <div className="flex gap-4">
        <Input
          placeholder="Search outlets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          startContent={<Search size={20} className="text-default-400" />}
          className="max-w-sm"
          variant="flat"
        />
      </div>

      <OutletCardsSection
        searchTerm={searchTerm}
        onEditTenant={handleEditTenant}
        onTenantSettings={handleTenantSettings}
        onDisableTenantClick={handleDisableTenantClick}
        onCreateTenant={handleCreateTenant}
        useTenants={useTenants}
      />

      <AddOutletModal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleModalSuccess}
      />

      <EditOutletModal
        isOpen={isEditModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleModalSuccess}
        tenant={selectedTenant}
      />

      <OutletSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleModalSuccess}
        tenant={selectedTenant}
      />

      <TenantConfirmationModals
        confirmAction={confirmAction}
        onCancel={handleCancelConfirmation}
        onConfirmDisable={handleConfirmedDisableTenant}
        isDisabling={disableTenantMutation.isPending}
      />
    </div>
  )
}
