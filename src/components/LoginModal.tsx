import { useEffect, useState } from "react"
import { Eye, EyeOff, LockKeyhole, X } from "lucide-react"
import type { Role } from "../security"
import { isSupabaseConfigured, supabase } from "../supabaseClient"
import { Crest } from "./Brand"

export function LoginModal({
  close,
  login,
}: {
  close: () => void
  login: (role: Exclude<Role, "public">, memberName?: string, memberId?: string) => void
}) {
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [verificationPending, setVerificationPending] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [close])

  const loadSessionIdentity = async (userId: string) => {
    const [roleResult, accountResult] = await Promise.all([
      supabase.from("roles").select("role,approved").eq("user_id", userId).maybeSingle(),
      supabase.from("member_accounts").select("member_id").eq("user_id", userId).maybeSingle(),
    ])
    if (roleResult.error) throw roleResult.error
    if (accountResult.error) throw accountResult.error
    const roleRow = roleResult.data
    const accountRow = accountResult.data
    if (roleRow?.approved !== true || !accountRow?.member_id) {
      throw new Error(
        "This account is not approved or linked to a chapter roster record. Contact the chapter administrator.",
      )
    }

    const memberId = accountRow?.member_id as string | undefined
    const { data: memberRow, error: memberError } = await supabase
      .from("member_directory")
      .select("display_name,full_name")
      .eq("member_id", memberId)
      .maybeSingle()
    if (memberError) throw memberError
    if (!memberRow) throw new Error("The linked roster record could not be found.")

    const nextRole =
      roleRow?.role === "admin"
        ? "admin"
        : roleRow?.role === "board"
          ? "board"
          : roleRow?.role === "member"
            ? "brother"
            : null
    if (!nextRole) throw new Error("This account has no recognized chapter role.")

    login(nextRole, memberRow.display_name || memberRow.full_name || "Brother", memberId)
  }

  const handleSubmit = async () => {
    if (!isSupabaseConfigured) {
      setError(
        "Member sign-in is unavailable until Supabase credentials are configured for this environment.",
      )
      return
    }

    const safeEmail = email.trim().toLowerCase()
    const safePassword = password

    if (!safeEmail || !safePassword) {
      setError("Enter your email and password.")
      return
    }

    setLoading(true)
    setError("")

    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: safeEmail,
          password: safePassword,
          options: {
            emailRedirectTo: window.location.origin,
          },
        })

        if (signUpError) throw signUpError

        if (!data.session) {
          setVerificationPending(true)
          setError(
            "Account created. Email verification is required before signing in. If the message does not arrive, Supabase SMTP delivery may need configuration.",
          )
          return
        }

        const { error: claimError } = await supabase.rpc("claim_member_account")
        if (claimError) throw claimError
        await loadSessionIdentity(data.session.user.id)
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: safeEmail,
          password: safePassword,
        })

        if (signInError) throw signInError

        const { error: claimError } = await supabase.rpc("claim_member_account")
        if (claimError) {
          const { data: accountRow } = await supabase
            .from("member_accounts")
            .select("member_id")
            .eq("user_id", data.user.id)
            .maybeSingle()

          if (!accountRow) throw claimError
        }

        await loadSessionIdentity(data.user.id)
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Authentication failed.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <aside className="auth-aside">
          <Crest light size="lg" />
          <div>
            <span className="auth-aside-kicker">Member access</span>
            <p className="auth-quote">
              Purpose in our work.
              <br />
              <em>Brotherhood</em> for life.
            </p>
            <span className="auth-aside-meta">
              Kappa Alpha Pi
              <br />
              Purdue University
            </span>
          </div>
        </aside>

        <div className="auth-panel">
          <button
            type="button"
            className="modal-close"
            onClick={close}
            aria-label="Close member access"
          >
            <X size={19} />
          </button>
          <span className="eyebrow">
            {mode === "login" ? "Member sign in" : "New account"}
          </span>
          <h2 id="auth-title">
            {mode === "login"
              ? "Welcome back, brother."
              : "Create your chapter account."}
          </h2>
          <p>
            {mode === "login"
              ? "Sign in with your chapter email and password."
              : "Create an account with the same email listed in the chapter roster."}
          </p>

          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              void handleSubmit()
            }}
          >
            <label className="field">
              <span>Chapter email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@purdue.edu"
                autoComplete="email"
              />
            </label>

            <label className="field">
              <span>Password</span>
              <span className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            {!isSupabaseConfigured && (
              <p className="form-error" role="status">
                Member sign-in needs this environment&apos;s Supabase credentials
                (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY).
              </p>
            )}

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="button auth-submit"
              type="submit"
              disabled={loading || !isSupabaseConfigured}
            >
              {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="auth-links">
            {mode === "login" && (
              <button
                className="text-button"
                type="button"
                disabled={loading || !email.trim() || !isSupabaseConfigured}
                onClick={async () => {
                  setLoading(true)
                  setError("")
                  const { error: resetError } = await supabase.auth.resetPasswordForEmail(
                    email.trim().toLowerCase(),
                    { redirectTo: window.location.origin },
                  )
                  setLoading(false)
                  setError(
                    resetError
                      ? resetError.message
                      : "Password reset email sent. Check your inbox.",
                  )
                }}
              >
                Forgot password?
              </button>
            )}

            {verificationPending && mode === "signup" && (
              <button
                className="text-button"
                type="button"
                disabled={loading || !email.trim()}
                onClick={async () => {
                  setLoading(true)
                  const { error: resendError } = await supabase.auth.resend({
                    type: "signup",
                    email: email.trim().toLowerCase(),
                    options: { emailRedirectTo: window.location.origin },
                  })
                  setLoading(false)
                  setError(
                    resendError
                      ? resendError.message
                      : "Verification resend requested. Check your inbox and spam folder.",
                  )
                }}
              >
                Resend verification email
              </button>
            )}

            <button
              className="text-button"
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login")
                setError("")
                setVerificationPending(false)
              }}
            >
              {mode === "login"
                ? "Need an account? Create one"
                : "Already have an account? Sign in"}
            </button>
          </div>

          <div className="auth-links">
            <span className="text-button" style={{ color: "var(--steel)", cursor: "default" }}>
              <LockKeyhole size={13} aria-hidden="true" /> Private chapter portal
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
