# Component Conventions

## Select/Autocomplete/Dropdown inside Drawer/Modal

HeroUI's `Select`, `Autocomplete`, and `Dropdown` components portal their popover to `document.body` by default. Inside focus-trapping overlays (Drawer/Modal), this causes the overlay to close when the dropdown is clicked — it interprets the click as "outside" the overlay.

**Fix:** Render the popover inside the overlay via `popoverProps.portalContainer` pointing to a DOM element within the drawer/modal.

### Pattern A: Form rendered directly inside Drawer/Modal

When the Select is directly in the Drawer/Modal component:

```typescript
import { useRef } from 'react'

// In the Drawer/Modal component
const bodyRef = useRef<HTMLDivElement>(null)

<DrawerBody>
  <div ref={bodyRef}>
    <Select
      label="Status"
      popoverProps={{ portalContainer: bodyRef.current! }}
    >
      {items.map((item) => <SelectItem key={item.key}>{item.label}</SelectItem>)}
    </Select>
  </div>
</DrawerBody>
```

### Pattern B: Form as a separate component (preferred)

When the form is a reusable component rendered inside a Drawer/Modal:

```typescript
// In the Drawer/Modal component — ref a wrapper div (DrawerContent does NOT accept ref)
const bodyRef = useRef<HTMLDivElement>(null)

<DrawerBody>
  <div ref={bodyRef}>
    <MyForm portalContainer={bodyRef.current} />
  </div>
</DrawerBody>

// In the Form component — accept and spread portalContainer to each Select
interface MyFormProps {
  portalContainer?: HTMLElement | null
}

<Select
  label="Unit"
  selectedKeys={value ? new Set([value]) : new Set()}
  onSelectionChange={handler}
  {...(portalContainer && { popoverProps: { portalContainer } })}
>
  {options.map((o) => <SelectItem key={o.key}>{o.label}</SelectItem>)}
</Select>
```

### Reference implementations
- `components/pos/inventory/` — 6 drawers already using this pattern correctly

---

## Drawer/Modal onClose render prop

Always use `onClose` from `DrawerContent`/`ModalContent` render prop to close the overlay. Do not manage close state manually.

```typescript
<Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
  <DrawerContent>
    {(onClose) => (
      <>
        {/* Use onClose to close drawer after actions */}
        <Button onPress={() => handleDelete(onClose)}>Delete</Button>
        <Button onPress={onClose}>Cancel</Button>
      </>
    )}
  </DrawerContent>
</Drawer>
```
