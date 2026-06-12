import clsx from 'clsx'
import { CheckCircle, XCircle, Clock, AlertTriangle, Wifi } from 'lucide-react'

const VARIANTS = {
  success:     { cls: 'badge-green',  icon: CheckCircle,    label: 'Success'   },
  failed:      { cls: 'badge-red',    icon: XCircle,        label: 'Failed'    },
  on:          { cls: 'badge-green',  icon: CheckCircle,    label: 'ON'        },
  off:         { cls: 'badge-gray',   icon: null,           label: 'OFF'       },
  running:     { cls: 'badge-green',  icon: CheckCircle,    label: 'Running'   },
  stopped:     { cls: 'badge-gray',   icon: null,           label: 'Stopped'   },
  unlocked:    { cls: 'badge-green',  icon: CheckCircle,    label: 'Unlocked'  },
  locked:      { cls: 'badge-red',    icon: XCircle,        label: 'Locked'    },
  pending:     { cls: 'badge-amber',  icon: Clock,          label: 'Pending'   },
  approved:    { cls: 'badge-green',  icon: CheckCircle,    label: 'Approved'  },
  rejected:    { cls: 'badge-red',    icon: XCircle,        label: 'Rejected'  },
  active:      { cls: 'badge-green',  icon: Wifi,           label: 'Active'    },
  inactive:    { cls: 'badge-gray',   icon: null,           label: 'Inactive'  },
  alert:       { cls: 'badge-red',    icon: AlertTriangle,  label: 'Alert'     },
  worker:      { cls: 'badge-blue',   icon: null,           label: 'Worker'    },
  admin:       { cls: 'badge-amber',  icon: null,           label: 'Admin'     },
}

export default function Badge({ variant = 'active', className, label: overrideLabel }) {
  const config = VARIANTS[variant] ?? { cls: 'badge-gray', icon: null, label: variant }
  const Icon = config.icon
  return (
    <span className={clsx(config.cls, className)}>
      {Icon && <Icon className="w-3 h-3" />}
      {overrideLabel ?? config.label}
    </span>
  )
}
