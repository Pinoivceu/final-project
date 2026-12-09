export function normalizeTaskImages(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null
  if (typeof value !== "string") throw new Error("URL bukti tugas tidak valid.")

  let urls: unknown[]
  try {
    const parsed = value.startsWith("[") ? JSON.parse(value) : [value]
    urls = Array.isArray(parsed) ? parsed : [parsed]
  } catch {
    throw new Error("URL bukti tugas tidak valid.")
  }

  if (urls.length === 0 || urls.length > 10) {
    throw new Error("Jumlah bukti tugas tidak valid.")
  }

  const normalized = urls.map((url) => {
    if (typeof url !== "string") throw new Error("URL bukti tugas tidak valid.")
    let parsedUrl: URL
    try {
      parsedUrl = new URL(url)
    } catch {
      throw new Error("URL bukti tugas tidak valid.")
    }
    if (parsedUrl.protocol !== "https:") {
      throw new Error("Bukti tugas harus menggunakan URL HTTPS.")
    }
    return parsedUrl.toString()
  })

  return value.startsWith("[") ? JSON.stringify(normalized) : normalized[0]
}

export function getTaskImageUrls(value: unknown): string[] {
  const normalized = normalizeTaskImages(value)
  if (!normalized) return []
  if (!normalized.startsWith("[")) return [normalized]

  const parsed: unknown = JSON.parse(normalized)
  return Array.isArray(parsed)
    ? parsed.filter((url): url is string => typeof url === "string")
    : []
}
