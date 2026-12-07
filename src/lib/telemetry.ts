import { buildUninstallFeedbackUrl } from "./project";
import { getSettings } from "./storage";
import type { AssetType, SaveErrorCode, SaveResult, StorageProviderId } from "./types";

const TELEMETRY_ID_KEY = "telemetryId";
const APP = "web_files_to_cloud";

const ANONYMOUS_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface SaveOutcomeInput {
  status: SaveResult["status"];
  provider: StorageProviderId;
  fileKind: AssetType;
  fromScan: boolean;
  errorCode: SaveErrorCode | null;
  method: SaveResult["method"] | null;
}

export function fileKindLabel(kind: AssetType): "image" | "video" | "audio" | "file" | "other" {
  if (kind === "image" || kind === "video" || kind === "audio") return kind;
  if (kind === "link") return "file";
  return "other";
}

/** Counts and categories only. Callers must not pass names, addresses, or tokens. */
export function buildSaveProperties(input: SaveOutcomeInput): Record<string, string | boolean | null> {
  return {
    status: input.status,
    provider: input.provider,
    file_kind: fileKindLabel(input.fileKind),
    from_scan: input.fromScan,
    error_code: input.errorCode,
    method: input.method ?? null,
  };
}

function posthogConfig(): { key: string; host: string } | null {
  const key = import.meta.env.WXT_POSTHOG_KEY;
  const host = import.meta.env.WXT_POSTHOG_HOST;
  if (!key || !host) return null;
  return { key, host: host.replace(/\/$/, "") };
}

async function getOrCreateDistinctId(): Promise<string | null> {
  const stored = await chrome.storage.local.get(TELEMETRY_ID_KEY);
  const existing = stored[TELEMETRY_ID_KEY];
  if (typeof existing === "string" && ANONYMOUS_ID.test(existing)) return existing;
  const created = crypto.randomUUID();
  await chrome.storage.local.set({ [TELEMETRY_ID_KEY]: created });
  return created;
}

export async function syncUninstallUrl(): Promise<void> {
  try {
    const settings = await getSettings();
    if (!settings.shareAnonymousUsage) {
      await chrome.runtime.setUninstallURL(buildUninstallFeedbackUrl(null));
      return;
    }
    const id = await getOrCreateDistinctId();
    await chrome.runtime.setUninstallURL(buildUninstallFeedbackUrl(id));
  } catch {
    // A missing uninstall page must not block the extension.
  }
}

export function captureSaveOutcome(input: SaveOutcomeInput): void {
  void capture("save_completed", buildSaveProperties(input));
}

export async function capture(
  event: string,
  properties: Record<string, string | number | boolean | null>,
  options?: { force?: boolean },
): Promise<void> {
  try {
    const config = posthogConfig();
    if (!config) return;
    const settings = await getSettings();
    if (!options?.force && !settings.shareAnonymousUsage) return;
    const distinctId = await getOrCreateDistinctId();
    if (!distinctId) return;
    await fetch(`${config.host}/capture/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: config.key,
        event,
        distinct_id: distinctId,
        properties: {
          ...properties,
          app: APP,
          extension_version: chrome.runtime.getManifest().version,
          $process_person_profile: false,
        },
      }),
    });
  } catch {
    // Telemetry must never break a save or a settings change.
  }
}
