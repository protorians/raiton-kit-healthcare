import "reflect-metadata"
import {Plugin} from "raiton/framework"
import {EventBus, RaitonConfig, type PluginScope} from "raiton/core"
import {
  loadHealthcareConfig,
  resolveHealthcareConfig,
  validateCapabilityComposition,
  validateHealthcareSecrets,
} from "./config.ts"
import {HEALTHCARE_ERRORS, HealthcareError} from "./errors.ts"
import {
  getKitHealthcareAdapter,
  getKitHealthcareKernel,
  KitHealthcareKernel,
  KitHealthcareRuntime,
  setKitHealthcareAdapter,
} from "./kernel.ts"
import {MemoryKitHealthcareAdapter} from "./adapters/memory.ts"
import {InstallationCompleted, Started} from "./events.ts"
import type {HealthcareHealthReport, HealthcareHooks, KitHealthcareAdapter} from "./types.ts"

let lastKernel: KitHealthcareKernel | null = getKitHealthcareKernel()

async function moduleConfig(project: Record<string, any>): Promise<{
  input: any
  hooks: HealthcareHooks
  enabled: boolean
}> {
  const key = "kitHealthcare"
  const raw = project[key] ?? project["healthcare"] ?? {}
  const nested = raw.module ?? project["kitHealthcareModule"] ?? raw
  const adapter = raw.adapter
  if (adapter && typeof adapter === "object" && Array.isArray(adapter.capabilities) && typeof adapter.transaction === "function") {
    setKitHealthcareAdapter(adapter as KitHealthcareAdapter)
  }
  let fileConfig: any = null
  try { fileConfig = await loadHealthcareConfig(process.cwd()) } catch { fileConfig = null }
  const hooks: HealthcareHooks = {
    ...((fileConfig as any)?.hooks ?? {}),
    ...(nested?.hooks ?? {}),
    ...(raw.hooks ?? {}),
  }
  const input = {...(fileConfig ?? {}), ...nested} as any
  delete input.hooks
  const enabled = Boolean(raw.enabled ?? false)
  return {input, hooks, enabled}
}

/** Idempotent module plugin. It configures the kernel, exposes health and publishes lifecycle events. */
@Plugin({name: "@raiton/kit-healthcare"})
export class KitHealthcarePlugin {
  async setup(scope: PluginScope): Promise<void> {
    const project = RaitonConfig.toObject() as Record<string, any>
    const {input, hooks, enabled} = await moduleConfig(project)
    const config = resolveHealthcareConfig(input)
    validateCapabilityComposition(config)
    if (enabled) validateHealthcareSecrets(config)
    if (config.persistence.orm && process.env.NODE_ENV === "production" && !getKitHealthcareAdapter().name) {
      throw new HealthcareError(HEALTHCARE_ERRORS.ADAPTER_MISSING, {orm: config.persistence.orm})
    }
    const adapter = input.adapter && typeof input.adapter === "object"
      ? input.adapter as KitHealthcareAdapter
      : getKitHealthcareAdapter() ?? new MemoryKitHealthcareAdapter()
    const kernel = new KitHealthcareKernel(config, adapter, undefined, hooks)
    try {
      kernel.events.setHost((definition, payload, metadata) =>
        EventBus.current.publish(definition as any, payload as any, metadata as any) as any)
    } catch { /* host event bus optional outside full app */ }
    lastKernel = kernel
    KitHealthcareRuntime.use(kernel)
    if (typeof (scope as any).use === "function") {
      ;(scope as any).use(async ({context, next}: any) => {
        context.state.healthcareModule = {
          name: "@raiton/kit-healthcare",
          capabilities: config.capabilities,
          adapter: kernel.adapter.name,
        }
        return next()
      })
    }
    await kernel.emit(InstallationCompleted, {capabilities: config.capabilities, adapter: kernel.adapter.name}, {})
    scope.addHook("onStart", async () => {
      await kernel.emit(Started, {capabilities: config.capabilities, adapter: kernel.adapter.name}, {})
    })
  }
}

export async function kitHealthcareHealth(
  kernel: KitHealthcareKernel | null = KitHealthcareRuntime.current ?? lastKernel,
): Promise<HealthcareHealthReport> {
  if (!kernel) {
    return {
      status: "unhealthy",
      adapter: "none",
      adapterVersion: "none",
      capabilities: [],
      pendingMigrations: [],
      checks: [{name: "kernel", status: "fail", message: "Kernel non configuré", remediation: "Montez KitHealthcarePlugin ou configurez le runtime."}],
    }
  }
  return kernel.health()
}

export {MemoryKitHealthcareAdapter, setKitHealthcareAdapter}
