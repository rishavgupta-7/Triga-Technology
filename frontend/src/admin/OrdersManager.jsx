import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  LayoutGrid,
  List,
  Mail,
  PauseCircle,
  Phone,
  PlayCircle,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { deleteAdminOrder, getAdminOrders, updateAdminOrder } from './api'

const ORDER_STAGES = [
  {
    id: 'NEW',
    label: 'New Order',
    shortLabel: 'New',
    description: 'Newly submitted client requests awaiting review.',
    pillClass: 'bg-[#e7efff] text-[#2251a8] border-[#b7ceff]',
    headerBg: 'bg-[#eef4ff]',
    dotClass: 'bg-[#3b6ff5]',
    icon: Sparkles,
  },
  {
    id: 'WORKING',
    label: 'Working Order',
    shortLabel: 'Working',
    description: 'Active projects currently in progress.',
    pillClass: 'bg-[#fcece6] text-[#9f441f] border-[#f4c0aa]',
    headerBg: 'bg-[#fff4ef]',
    dotClass: 'bg-[#eb7a47]',
    icon: PlayCircle,
  },
  {
    id: 'PAUSED',
    label: 'Pause Order',
    shortLabel: 'Paused',
    description: 'On-hold orders waiting for client input or scheduling.',
    pillClass: 'bg-[#fcf3dc] text-[#8d6111] border-[#edd699]',
    headerBg: 'bg-[#fff9ea]',
    dotClass: 'bg-[#d99b1e]',
    icon: PauseCircle,
  },
  {
    id: 'COMPLETED',
    label: 'Completed Order',
    shortLabel: 'Completed',
    description: 'Delivered and completed client orders.',
    pillClass: 'bg-[#e3f6eb] text-[#186a3b] border-[#a8e2c1]',
    headerBg: 'bg-[#effbf4]',
    dotClass: 'bg-[#22a05b]',
    icon: CheckCircle2,
  },
]

const STAGE_MAP = Object.fromEntries(ORDER_STAGES.map((s) => [s.id, s]))

function getQuickActions(status) {
  switch (status) {
    case 'NEW':
      return [
        { target: 'WORKING', label: 'Move to Working' },
        { target: 'PAUSED', label: 'Pause' },
      ]
    case 'WORKING':
      return [
        { target: 'PAUSED', label: 'Pause Order' },
        { target: 'COMPLETED', label: 'Mark Completed' },
      ]
    case 'PAUSED':
      return [
        { target: 'WORKING', label: 'Resume Working' },
        { target: 'COMPLETED', label: 'Mark Completed' },
      ]
    case 'COMPLETED':
      return [{ target: 'WORKING', label: 'Reopen Working' }]
    default:
      return [{ target: 'WORKING', label: 'Move to Working' }]
  }
}

function OrderCard({
  order,
  busyId,
  confirmDeleteId,
  noteDraft,
  onNoteChange,
  onSaveNotes,
  onChangeStatus,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}) {
  const stage = STAGE_MAP[order.status] || STAGE_MAP.NEW
  const isBusy = busyId === order.id
  const quickActions = getQuickActions(order.status)
  const noteChanged = (noteDraft ?? order.adminNotes ?? '') !== (order.adminNotes ?? '')

  return (
    <article className="rounded-2xl border border-[#DCDFF7] bg-white p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#F0EEFD] px-2 py-0.5 font-mono text-[11px] font-bold text-[#15172A]">
              #{order.id}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${stage.pillClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${stage.dotClass}`} />
              <span>{stage.label}</span>
            </span>
          </div>
          <h3 className="mt-1.5 text-sm font-bold text-[#15172A]">
            {order.fullName}
          </h3>
        </div>

        <span className="inline-flex items-center gap-1 text-[11px] text-[#5e668c]">
          <Clock className="h-3 w-3" />
          <span>{new Date(order.createdAt).toLocaleString()}</span>
        </span>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4a5173]">
        <a
          href={`mailto:${order.email}`}
          className="inline-flex items-center gap-1 hover:text-[#15172A] hover:underline"
        >
          <Mail className="h-3.5 w-3.5 text-[#5e668c]" />
          <span>{order.email}</span>
        </a>
        {order.phone ? (
          <a
            href={`tel:${order.phone}`}
            className="inline-flex items-center gap-1 hover:text-[#15172A] hover:underline"
          >
            <Phone className="h-3.5 w-3.5 text-[#5e668c]" />
            <span>{order.phone}</span>
          </a>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className="rounded-lg bg-[#eef1ff] px-2.5 py-1 text-[11px] font-bold text-[#15172A]">
          {order.serviceTitle || order.serviceId}
        </span>
        <span className="rounded-lg border border-[#DCDFF7] bg-[#F8F9FF] px-2.5 py-1 text-[11px] font-semibold text-[#4a5173]">
          Budget: {order.budget}
        </span>
        <span className="rounded-lg border border-[#DCDFF7] bg-[#F8F9FF] px-2.5 py-1 text-[11px] font-semibold text-[#4a5173]">
          Timeline: {order.timeline}
        </span>
      </div>

      <p className="rounded-xl border border-[#eef0fa] bg-[#F8F9FF]/70 px-3 py-2.5 text-xs leading-relaxed text-[#2c314f] whitespace-pre-wrap">
        {order.brief}
      </p>

      {/* Admin Notes */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-semibold text-[#5e668c]">
            Admin Notes
          </label>
          {noteChanged && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onSaveNotes(order.id)}
              className="rounded-lg bg-[#15172A] px-2.5 py-1 text-[10px] font-bold text-[#F0EEFD] hover:bg-[#232645] disabled:opacity-50 cursor-pointer"
            >
              Save Note
            </button>
          )}
        </div>
        <textarea
          rows={2}
          value={noteDraft ?? order.adminNotes ?? ''}
          onChange={(e) => onNoteChange(order.id, e.target.value)}
          placeholder="Add internal progress notes..."
          className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-2.5 py-1.5 text-xs text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
        />
      </div>

      {/* Stage Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef0fa] pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {quickActions.map((action) => (
            <button
              key={action.target}
              type="button"
              disabled={isBusy}
              onClick={() => onChangeStatus(order.id, action.target)}
              className="rounded-xl bg-[#BDCEF6]/75 px-2.5 py-1.5 text-[11px] font-bold text-[#15172A] transition hover:bg-[#97B9F0] disabled:opacity-50 cursor-pointer"
            >
              {action.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <select
            aria-label={`Move order #${order.id} status`}
            value={order.status}
            disabled={isBusy}
            onChange={(e) => onChangeStatus(order.id, e.target.value)}
            className="rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#15172A] outline-none focus:border-[#97B9F0] cursor-pointer"
          >
            {ORDER_STAGES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>

          {confirmDeleteId === order.id ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onConfirmDelete(order.id)}
                className="rounded-lg bg-[#b42318] px-2 py-1 text-[10px] font-bold text-white cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={onCancelDelete}
                className="rounded-lg border border-[#DCDFF7] bg-white px-2 py-1 text-[10px] font-semibold text-[#15172A] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Delete order #${order.id}`}
              disabled={isBusy}
              onClick={() => onRequestDelete(order.id)}
              className="rounded-lg border border-[#e79a96] bg-[#F8D3D2]/50 p-1.5 text-[#7a2021] hover:bg-[#F8D3D2] disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default function OrdersManager({ onUnauthorized, onCountsChange }) {
  const [orders, setOrders] = useState([])
  const [counts, setCounts] = useState({
    NEW: 0,
    WORKING: 0,
    PAUSED: 0,
    COMPLETED: 0,
    total: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [activeStage, setActiveStage] = useState('ALL')
  const [viewMode, setViewMode] = useState('board')
  const [searchQuery, setSearchQuery] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [noteDrafts, setNoteDrafts] = useState({})
  const [reloadTick, setReloadTick] = useState(0)

  const syncCounts = (list) => {
    const next = {
      NEW: 0,
      WORKING: 0,
      PAUSED: 0,
      COMPLETED: 0,
      total: list.length,
    }
    list.forEach((o) => {
      if (Object.prototype.hasOwnProperty.call(next, o.status)) {
        next[o.status] += 1
      }
    })
    setCounts(next)
    onCountsChange?.(next)
  }

  useEffect(() => {
    let active = true
    getAdminOrders()
      .then((data) => {
        if (!active) return
        const nextOrders = data.orders || []
        setOrders(nextOrders)
        if (data.counts) {
          setCounts(data.counts)
          onCountsChange?.(data.counts)
        } else {
          syncCounts(nextOrders)
        }
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onUnauthorized?.()
          return
        }
        setError(err.message || 'Failed to load service orders.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [onUnauthorized, reloadTick]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleRefresh = () => {
    setLoading(true)
    setError('')
    setReloadTick((t) => t + 1)
  }

  const handleChangeStatus = async (orderId, nextStatus) => {
    setBusyId(orderId)
    setError('')
    setStatusMessage('')
    try {
      const data = await updateAdminOrder(orderId, { status: nextStatus })
      const updatedOrder = data.order
      setOrders((prev) => {
        const next = prev.map((o) => (o.id === orderId ? updatedOrder : o))
        syncCounts(next)
        return next
      })
      const stageLabel = STAGE_MAP[nextStatus]?.label || nextStatus
      setStatusMessage(`Order #${orderId} moved to ${stageLabel}.`)
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Could not update order status.')
    } finally {
      setBusyId(null)
    }
  }

  const handleSaveNotes = async (orderId) => {
    setBusyId(orderId)
    setError('')
    setStatusMessage('')
    try {
      const data = await updateAdminOrder(orderId, {
        adminNotes: noteDrafts[orderId] ?? '',
      })
      const updatedOrder = data.order
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updatedOrder : o)))
      setStatusMessage(`Saved notes for order #${orderId}.`)
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Could not save order notes.')
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmDelete = async (orderId) => {
    setBusyId(orderId)
    setError('')
    setStatusMessage('')
    try {
      await deleteAdminOrder(orderId)
      setConfirmDeleteId(null)
      setOrders((prev) => {
        const next = prev.filter((o) => o.id !== orderId)
        syncCounts(next)
        return next
      })
      setStatusMessage(`Order #${orderId} deleted.`)
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setError(err.message || 'Could not delete order.')
    } finally {
      setBusyId(null)
    }
  }

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return orders.filter((order) => {
      if (viewMode === 'list' && activeStage !== 'ALL' && order.status !== activeStage) {
        return false
      }
      if (!q) return true
      return (
        String(order.id).includes(q) ||
        (order.fullName || '').toLowerCase().includes(q) ||
        (order.email || '').toLowerCase().includes(q) ||
        (order.phone || '').toLowerCase().includes(q) ||
        (order.serviceTitle || '').toLowerCase().includes(q) ||
        (order.brief || '').toLowerCase().includes(q)
      )
    })
  }, [orders, viewMode, activeStage, searchQuery])

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#DCDFF7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#15172A]" />
            <h2 className="text-lg font-bold text-[#15172A]">
              Client Service Orders
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#5e668c]">
            Manage incoming requests from <code className="font-mono">/order-service</code> and move orders across New, Working, Paused, and Completed stages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/order-service"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCDFF7] bg-white px-3.5 py-2 text-xs font-semibold text-[#15172A] transition hover:bg-[#eef1ff]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Order Form</span>
          </a>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#15172A] px-3.5 py-2 text-xs font-bold text-[#F0EEFD] transition hover:bg-[#232645] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Orders</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#e79a96] bg-[#F8D3D2]/60 px-4 py-3 text-sm text-[#7a2021]">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-[#97B9F0] bg-[#BDCEF6]/35 px-4 py-3 text-sm font-medium text-[#15172A]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2251a8]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Stage Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ORDER_STAGES.map((stage) => {
          const Icon = stage.icon
          const count = counts[stage.id] ?? 0
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => {
                setViewMode('list')
                setActiveStage(stage.id)
              }}
              className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/80 p-4 text-left transition hover:border-[#97B9F0] hover:bg-white cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${stage.pillClass}`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{stage.label}</span>
                </span>
                <span className="text-2xl font-extrabold text-[#15172A]">
                  {count}
                </span>
              </div>
              <p className="mt-2 text-[11px] text-[#5e668c]">
                {stage.description}
              </p>
            </button>
          )
        })}
      </div>

      {/* Controls Bar: View Toggle, Filter Tabs, Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] p-1">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                viewMode === 'board'
                  ? 'bg-[#15172A] text-[#F0EEFD]'
                  : 'text-[#4a5173] hover:text-[#15172A]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Pipeline Board</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#15172A] text-[#F0EEFD]'
                  : 'text-[#4a5173] hover:text-[#15172A]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>List View</span>
            </button>
          </div>

          {viewMode === 'list' && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveStage('ALL')}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  activeStage === 'ALL'
                    ? 'bg-[#15172A] text-[#F0EEFD]'
                    : 'border border-[#DCDFF7] bg-white text-[#4a5173]'
                }`}
              >
                All ({counts.total})
              </button>
              {ORDER_STAGES.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(stage.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    activeStage === stage.id
                      ? 'bg-[#15172A] text-[#F0EEFD]'
                      : 'border border-[#DCDFF7] bg-white text-[#4a5173]'
                  }`}
                >
                  {stage.label} ({counts[stage.id] ?? 0})
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5e668c]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, service..."
            className="w-full rounded-xl border border-[#DCDFF7] bg-[#F8F9FF] py-2 pl-8 pr-3 text-xs text-[#15172A] outline-none focus:border-[#97B9F0] focus:bg-white"
          />
        </div>
      </div>

      {/* Body */}
      {loading && orders.length === 0 ? (
        <div className="rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF] p-8 text-center text-sm text-[#5e668c]">
          Loading client orders...
        </div>
      ) : viewMode === 'board' ? (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
          {ORDER_STAGES.map((stage) => {
            const stageOrders = filteredOrders.filter(
              (order) => order.status === stage.id
            )
            return (
              <div
                key={stage.id}
                className="flex flex-col rounded-2xl border border-[#DCDFF7] bg-[#F8F9FF]/75"
              >
                <div
                  className={`flex items-center justify-between rounded-t-2xl border-b border-[#DCDFF7] px-4 py-3 ${stage.headerBg}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${stage.dotClass}`} />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#15172A]">
                      {stage.label}
                    </span>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#15172A] shadow-sm">
                    {stageOrders.length}
                  </span>
                </div>

                <div className="flex-1 space-y-3 p-3">
                  {stageOrders.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#DCDFF7] bg-white/60 p-5 text-center text-xs text-[#5e668c]">
                      No orders in {stage.label}.
                    </div>
                  ) : (
                    stageOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        busyId={busyId}
                        confirmDeleteId={confirmDeleteId}
                        noteDraft={noteDrafts[order.id]}
                        onNoteChange={(id, val) =>
                          setNoteDrafts((prev) => ({ ...prev, [id]: val }))
                        }
                        onSaveNotes={handleSaveNotes}
                        onChangeStatus={handleChangeStatus}
                        onRequestDelete={setConfirmDeleteId}
                        onCancelDelete={() => setConfirmDeleteId(null)}
                        onConfirmDelete={handleConfirmDelete}
                      />
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCDFF7] bg-[#F8F9FF] p-8 text-center text-sm text-[#5e668c]">
          No client orders match the current filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              busyId={busyId}
              confirmDeleteId={confirmDeleteId}
              noteDraft={noteDrafts[order.id]}
              onNoteChange={(id, val) =>
                setNoteDrafts((prev) => ({ ...prev, [id]: val }))
              }
              onSaveNotes={handleSaveNotes}
              onChangeStatus={handleChangeStatus}
              onRequestDelete={setConfirmDeleteId}
              onCancelDelete={() => setConfirmDeleteId(null)}
              onConfirmDelete={handleConfirmDelete}
            />
          ))}
        </div>
      )}
    </section>
  )
}
