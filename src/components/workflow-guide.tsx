import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

export type StepState = "done" | "current" | "later"

export type WorkflowStep = {
  title: string
  detail: string
  href: string
  action: string
  state: StepState
}

const stateLabel: Record<StepState, string> = {
  done: "Selesai",
  current: "Lakukan sekarang",
  later: "Berikutnya",
}

export function WorkflowGuide({
  title,
  description,
  steps,
}: {
  title: string
  description: string
  steps: WorkflowStep[]
}) {
  return (
    <section className="rounded-xl bg-card p-5 ring-1 ring-border sm:p-6">
      <div className="max-w-2xl">
        <h2 className="text-lg font-semibold tracking-[-0.01em] text-foreground">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        {steps.map((step, index) => {
          const current = step.state === "current"
          const done = step.state === "done"

          return (
            <Link
              key={step.title}
              href={step.href}
              className={`group flex min-h-40 flex-col rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                current
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:border-primary/40 hover:bg-accent/40"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`flex size-7 items-center justify-center rounded-full text-xs font-semibold ${
                    current
                      ? "bg-primary-foreground text-primary"
                      : done
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {done ? <Check className="size-3.5" /> : index + 1}
                </span>
                <span className={`text-xs font-medium ${current ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                  {stateLabel[step.state]}
                </span>
              </div>

              <h3 className="mt-4 font-semibold tracking-[-0.01em]">{step.title}</h3>
              <p className={`mt-1 text-sm leading-6 ${current ? "text-primary-foreground/85" : "text-muted-foreground"}`}>
                {step.detail}
              </p>
              <span className="mt-auto flex items-center gap-1.5 pt-4 text-sm font-semibold">
                {step.action}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
