import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BookOpen, Building2, Check, PenLine } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { pageHead } from "@/lib/product";
import { updateCurrentUser, useCurrentUser, type Role } from "@/lib/auth";

export const Route = createFileRoute("/onboarding")({
  head: () => pageHead("Welcome", "Choose your roles, goals and topics for your Eboookly account.", "/onboarding"),
  component: Onboarding,
});

const roleOptions: { value: Role; label: string; text: string; icon: typeof PenLine }[] = [
  { value: "author", label: "Author", text: "I want to write and publish my own ebooks.", icon: PenLine },
  { value: "reader", label: "Reader", text: "I want to discover and buy great ebooks.", icon: BookOpen },
  { value: "publisher", label: "Publisher / seller", text: "I want to sell ebooks in my own storefront.", icon: Building2 },
];
const interestOptions = ["Business", "Self-help", "Cooking", "Technology", "Fiction", "Parenting", "Health", "Education", "Finance", "Travel"];
const goalOptions = ["Finish my first ebook", "Grow an audience", "Earn income from books", "Just exploring"];

function Onboarding() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [roles, setRoles] = useState<Role[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [goal, setGoal] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="px-5 py-20 text-center">
        <p className="text-muted-foreground">Please create an account first.</p>
        <Button asChild className="mt-4"><Link to="/signup">Create account</Link></Button>
      </div>
    );
  }

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const canNext = step === 0 ? roles.length > 0 : step === 1 ? interests.length > 0 : goal !== "";

  async function next() {
    if (step < 2) return setStep(step + 1);
    setSaving(true); setError("");
    try { await updateCurrentUser({ roles, interests, goal, onboarded: true }); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save."); setSaving(false); return; }
    navigate({ to: roles.includes("author") || roles.includes("publisher") ? "/studio" : "/marketplace" });
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Step {step + 1} of 3</p>
      <Progress value={((step + 1) / 3) * 100} className="mt-3 h-1.5" />
      {step === 0 && (
        <>
          <h1 className="mt-8 text-3xl font-semibold">Hi {user.name.split(" ")[0]}, how will you use Eboookly?</h1>
          <p className="mt-2 text-muted-foreground">Pick all that apply. You can change this later.</p>
          <div className="mt-6 grid gap-3">
            {roleOptions.map(({ value, label, text, icon: Icon }) => {
              const on = roles.includes(value);
              return (
                <button key={value} aria-pressed={on} onClick={() => setRoles(toggle(roles, value))}
                  className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border bg-card p-4 text-left transition-colors ${on ? "border-accent bg-accent-soft" : "hover:bg-muted"}`}>
                  <Icon className="size-5 text-accent" />
                  <span className="min-w-0"><span className="block font-medium">{label}</span><span className="block text-sm text-muted-foreground">{text}</span></span>
                  {on ? <Check className="size-5 text-accent" /> : <span className="size-5" />}
                </button>
              );
            })}
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <h1 className="mt-8 text-3xl font-semibold">What topics interest you?</h1>
          <p className="mt-2 text-muted-foreground">We'll use these to tailor suggestions.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {interestOptions.map((i) => (
              <button key={i} aria-pressed={interests.includes(i)} onClick={() => setInterests(toggle(interests, i))}
                className={`rounded-full border px-4 py-1.5 text-sm ${interests.includes(i) ? "border-accent bg-accent-soft" : "bg-card hover:bg-muted"}`}>{i}</button>
            ))}
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <h1 className="mt-8 text-3xl font-semibold">What's your main goal?</h1>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {goalOptions.map((g) => (
              <button key={g} aria-pressed={goal === g} onClick={() => setGoal(g)}
                className={`rounded-xl border p-4 text-left font-medium ${goal === g ? "border-accent bg-accent-soft" : "bg-card hover:bg-muted"}`}>{g}</button>
            ))}
          </div>
        </>
      )}
      {error && <p role="alert" className="mt-6 text-sm text-destructive">{error}</p>}
      <div className="mt-8 flex justify-between">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        <Button disabled={!canNext || saving} onClick={next} className="bg-accent text-accent-foreground hover:bg-accent/90">
          {step < 2 ? "Continue" : "Finish setup"}
        </Button>
      </div>
    </div>
  );
}
